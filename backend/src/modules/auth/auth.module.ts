import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  Injectable,
  Module,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule, PassportStrategy } from '@nestjs/passport';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { OAuth2Client } from 'google-auth-library';
import { ExtractJwt, Strategy } from 'passport-jwt';
import {
  AuthUserPayload,
  CurrentUser,
  UserRole,
} from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserDocument } from '../users/schemas/user.schema';
import { UsersModule } from '../users/users.module';
import { UsersService } from '../users/users.service';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  @MinLength(2)
  displayName: string;

  @IsOptional()
  @IsString()
  nativeLanguage?: string;

  @IsOptional()
  @IsString()
  targetLanguage?: string;
}

export class AdminRegisterDto extends RegisterDto {
  @IsString()
  @MinLength(1)
  adminSetupKey: string;
}

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}

export class GoogleAuthDto {
  @IsString()
  @MinLength(10)
  idToken: string;

  @IsOptional()
  @IsIn(['user', 'admin'])
  loginAs?: UserRole;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  validate(payload: {
    sub: string;
    email: string;
    role?: UserRole;
  }): AuthUserPayload {
    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role ?? 'user',
    };
  }
}

@Injectable()
export class AuthService {
  private readonly googleClient = new OAuth2Client();

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  getGoogleConfig() {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID')?.trim() || null;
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
    const adminAllowlist = (this.configService.get<string>('ADMIN_EMAILS') ?? '')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    const role: UserRole = adminAllowlist.includes(email) ? 'admin' : 'user';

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

  private safeEqualSecret(a: string, b: string): boolean {
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  }

  async registerAdmin(dto: AdminRegisterDto) {
    const configuredKey = this.configService.get<string>('ADMIN_SETUP_KEY')?.trim();
    if (!configuredKey) {
      throw new ForbiddenException('ADMIN_SETUP_KEY is not configured on the server');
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
    const adminAllowlist = (this.configService.get<string>('ADMIN_EMAILS') ?? '')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    if (adminAllowlist.includes(user.email.toLowerCase()) && user.role !== 'admin') {
      user.role = 'admin';
      user.onboardingCompleted = true;
      await user.save();
    }
    return this.buildAuthResult(user);
  }

  async loginAdmin(dto: LoginDto) {
    const user = await this.verifyLocalCredentials(dto);
    if (user.role !== 'admin') {
      throw new ForbiddenException('This account does not have admin privileges');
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
    const adminAllowlist = (this.configService.get<string>('ADMIN_EMAILS') ?? '')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    const isAllowlistedAdmin = adminAllowlist.includes(email);

    let user =
      (await this.usersService.findByGoogleId(payload.sub)) ??
      (await this.usersService.findByEmail(email));

    if (!user) {
      user = await this.usersService.create({
        email,
        passwordHash: null,
        displayName: payload.name || email.split('@')[0],
        role: isAllowlistedAdmin ? 'admin' : 'user',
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
      if (isAllowlistedAdmin && user.role !== 'admin') {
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

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('google/config')
  getGoogleConfig() {
    return this.authService.getGoogleConfig();
  }

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.registerUser(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.loginUser(dto);
  }

  @Post('admin/register')
  registerAdmin(@Body() dto: AdminRegisterDto) {
    return this.authService.registerAdmin(dto);
  }

  @Post('admin/login')
  loginAdmin(@Body() dto: LoginDto) {
    return this.authService.loginAdmin(dto);
  }

  @Post('google')
  loginWithGoogle(@Body() dto: GoogleAuthDto) {
    return this.authService.loginWithGoogle(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: AuthUserPayload) {
    return this.authService.getMe(user.userId);
  }
}

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '7d',
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
