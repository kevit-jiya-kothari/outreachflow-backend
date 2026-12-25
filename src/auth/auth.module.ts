import { Module } from '@nestjs/common';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsersModule } from '../users/users.module.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { EmailModule } from '../email/email.module.js';
import { SharedJwtModule } from '../common/jwt/jwt.module.js';

@Module({
    imports: [UsersModule, EmailModule, SharedJwtModule],
    controllers: [AuthController],
    providers: [AuthService, JwtAuthGuard],
    exports: [JwtAuthGuard, SharedJwtModule],
})
export class AuthModule {}
