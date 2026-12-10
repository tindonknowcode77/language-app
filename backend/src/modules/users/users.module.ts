import {
  Body,
  Controller,
  Get,
  Module,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import {
  AuthUserPayload,
  CurrentUser,
  UserRole,
} from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CefrLevel, User, UserSchema } from './schemas/user.schema';
import { UsersService } from './users.service';

export class UpdateUserRoleDto {
  @IsIn(['user', 'admin'])
  role: UserRole;
}

export class OnboardingDto {
  @IsOptional()
  @IsString()
  nativeLanguage?: string;

  @IsString()
  targetLanguage: string;

  @IsIn(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'])
  level: CefrLevel;

  @IsInt()
  @Min(5)
  @Max(180)
  dailyGoalMinutes: number;
}

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('me/onboarding')
  completeOnboarding(
    @CurrentUser() user: AuthUserPayload,
    @Body() dto: OnboardingDto,
  ) {
    return this.usersService.completeOnboarding(user.userId, dto);
  }

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Get()
  listUsers() {
    return this.usersService.findAllSanitized();
  }

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Patch(':userId/role')
  updateRole(
    @Param('userId') userId: string,
    @Body() dto: UpdateUserRoleDto,
  ) {
    return this.usersService.updateRole(userId, dto.role);
  }
}

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  controllers: [UsersController],
  providers: [UsersService, RolesGuard],
  exports: [UsersService],
})
export class UsersModule {}
