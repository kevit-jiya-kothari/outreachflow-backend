import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';
import type { AuthenticatedRequest } from './user.interface.js';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @UseGuards(JwtAuthGuard)
    @Get('me')
    getMyAccount(@Req() request: AuthenticatedRequest) {
        return this.usersService.getMyAccount(new ParseObjectIdPipe().transform(request.user.sub));
    }

    @UseGuards(JwtAuthGuard)
    @Patch('me/profile')
    updateProfile(@Req() request: AuthenticatedRequest, @Body() dto: UpdateProfileDto) {
        return this.usersService.updateProfile(
            new ParseObjectIdPipe().transform(request.user.sub),
            dto,
        );
    }

    @UseGuards(JwtAuthGuard)
    @Patch('me/password')
    changePassword(@Req() request: AuthenticatedRequest, @Body() dto: ChangePasswordDto) {
        return this.usersService.changePassword(
            new ParseObjectIdPipe().transform(request.user.sub),
            dto,
        );
    }
}
