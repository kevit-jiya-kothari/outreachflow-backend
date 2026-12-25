import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { User, UserSchema } from './schemas/user.schema.js';
import { UsersRepository } from './repositories/users.repository.js';
import { UsersService } from './users.service.js';
import { UsersController } from './users.controller.js';
import { EmailModule } from '../email/email.module.js';
import { SharedJwtModule } from '../common/jwt/jwt.module.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
        EmailModule,
        SharedJwtModule,
    ],
    controllers: [UsersController],
    providers: [UsersRepository, UsersService, JwtAuthGuard],
    exports: [UsersService],
})
export class UsersModule {}
