import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';

import { Request } from 'express';
import { Types } from 'mongoose';

import { UsersService } from './users.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';

interface AuthenticatedRequest extends Request {
    user: {
        sub: string;
        email: string;
    };
}

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    // Get logged-in user's account details
    @UseGuards(JwtAuthGuard)
    @Get('me')
    getMyAccount(@Req() request: AuthenticatedRequest) {
        return this.usersService.getMyAccount(new Types.ObjectId(request.user.sub));
    }

    // Update profile name
    @UseGuards(JwtAuthGuard)
    @Patch('me/profile')
    updateProfile(@Req() request: AuthenticatedRequest, @Body() dto: UpdateProfileDto) {
        return this.usersService.updateProfile(new Types.ObjectId(request.user.sub), dto);
    }

    // Change account password
    @UseGuards(JwtAuthGuard)
    @Patch('me/password')
    changePassword(@Req() request: AuthenticatedRequest, @Body() dto: ChangePasswordDto) {
        return this.usersService.changePassword(new Types.ObjectId(request.user.sub), dto);
    }
}
