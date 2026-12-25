import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import type { UserRole } from '../../common/decorators/current-user.decorator';
import type { UserDocument } from '../users/schemas/user.schema';
import { UsersService } from '../users/users.service';
import type {
  AdminRegisterDto,
  GoogleAuthDto,
  LoginDto,
  RegisterDto,
} from './dto/auth.dto';

@Injectable()
export class AuthService {
  private readonly googleClient = new OAuth2Client();

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  getGoogleConfig() {
    const clientId =
      this.configService.get<string>('GOOGLE_CLIENT_ID')?.trim() || null;
    return {
      enabled: Boolean(clientId),
      clientId,
    };
  }

  async registerUser(dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const email = dto.email.toLowerCase().trim();
    const role: UserRole = this.isAllowlistedAdmin(email) ? 'admin' : 'user';
    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.usersService.create({
      email,
      passwordHash,
      displayName: dto.displayName,
      role,
      authProvider: 'local',
      nativeLanguage: dto.nativeLanguage,
      targetLanguage: dto.targetLanguage,
    });

    return this.buildAuthResult(user);
  }

  async registerAdmin(dto: AdminRegisterDto) {
    const configuredKey = this.configService
      .get<string>('ADMIN_SETUP_KEY')
      ?.trim();
    if (!configuredKey) {
      throw new ForbiddenException(
        'ADMIN_SETUP_KEY is not configured on the server',
      );
    }
    if (!this.safeEqualSecret(dto.adminSetupKey, configuredKey)) {
      throw new ForbiddenException('Invalid admin setup key');
    }

    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      email: dto.email,
      passwordHash,
      displayName: dto.displayName,
      role: 'admin',
      authProvider: 'local',
      nativeLanguage: dto.nativeLanguage,
      targetLanguage: dto.targetLanguage,
    });

    return this.buildAuthResult(user);
  }

  async loginUser(dto: LoginDto) {
    const user = await this.verifyLocalCredentials(dto);
    if (
      this.isAllowlistedAdmin(user.email.toLowerCase()) &&
      user.role !== 'admin'
    ) {
      user.role = 'admin';
      user.onboardingCompleted = true;
      await user.save();
    }
    return this.buildAuthResult(user);
  }

  async loginAdmin(dto: LoginDto) {
    const user = await this.verifyLocalCredentials(dto);
    if (user.role !== 'admin') {
      throw new ForbiddenException(
        'This account does not have admin privileges',
      );
    }
    return this.buildAuthResult(user);
  }

  async loginWithGoogle(dto: GoogleAuthDto) {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID')?.trim();
    if (!clientId) {
      throw new BadRequestException(
        'Google Sign-In is not configured (missing GOOGLE_CLIENT_ID in backend/.env)',
      );
    }

    let payload:
      | {
          sub?: string;
          email?: string;
          email_verified?: boolean;
          name?: string;
          picture?: string;
        }
      | undefined;

    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken: dto.idToken,
        audience: clientId,
      });
      payload = ticket.getPayload();
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      console.error('[AuthService] Google verifyIdToken failed:', detail);
      throw new UnauthorizedException('Invalid or expired Google ID token');
    }

    if (!payload?.sub || !payload.email) {
      throw new UnauthorizedException('Google account payload is incomplete');
    }
    if (payload.email_verified !== true) {
      throw new UnauthorizedException('Google account email is not verified');
    }

    const email = payload.email.toLowerCase().trim();
    const isAdminEmail = this.isAllowlistedAdmin(email);

    let user =
      (await this.usersService.findByGoogleId(payload.sub)) ??
      (await this.usersService.findByEmail(email));

    if (!user) {
      user = await this.usersService.create({
        email,
        passwordHash: null,
        displayName: payload.name || email.split('@')[0],
        role: isAdminEmail ? 'admin' : 'user',
        authProvider: 'google',
        googleId: payload.sub,
        avatarUrl: payload.picture ?? '',
      });
    } else {
      let dirty = false;
      if (!user.googleId) {
        user.googleId = payload.sub;
        dirty = true;
      }
      if (payload.picture && user.avatarUrl !== payload.picture) {
        user.avatarUrl = payload.picture;
        dirty = true;
      }
      if (isAdminEmail && user.role !== 'admin') {
        user.role = 'admin';
        dirty = true;
      }
      if (dirty) {
        await user.save();
      }
    }

    if (dto.loginAs === 'admin' && user.role !== 'admin') {
      throw new ForbiddenException(
        'This Google account does not have admin privileges',
      );
    }

    return this.buildAuthResult(user);
  }

  async getMe(userId: string) {
    return this.usersService.getProfileOrThrow(userId);
  }

  private isAllowlistedAdmin(email: string): boolean {
    const allowlist = (this.configService.get<string>('ADMIN_EMAILS') ?? '')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    return allowlist.includes(email.toLowerCase().trim());
  }

  private safeEqualSecret(a: string, b: string): boolean {
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  }

  private async verifyLocalCredentials(dto: LoginDto): Promise<UserDocument> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    if (!user.passwordHash) {
      throw new UnauthorizedException(
        'This account uses Google Sign-In. Please sign in with Google.',
      );
    }

    const isValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return user;
  }

  private buildAuthResult(user: UserDocument) {
    const accessToken = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        authProvider: user.authProvider,
        avatarUrl: user.avatarUrl,
        nativeLanguage: user.nativeLanguage,
        targetLanguage: user.targetLanguage,
        level: user.level,
        dailyGoalMinutes: user.dailyGoalMinutes,
        onboardingCompleted: user.onboardingCompleted,
      },
    };
  }
}
