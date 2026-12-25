import {
    Injectable,
    NotFoundException,
    BadRequestException,
    UnauthorizedException,
} from '@nestjs/common';

import { Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { User, UserDocument } from './schemas/user.schema.js';
import { UsersRepository } from './repositories/users.repository.js';
import { EmailService } from '../email/email.service.js';

import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';

@Injectable()
export class UsersService {
    constructor(
        private readonly usersRepository: UsersRepository,
        private readonly emailService: EmailService,
    ) {}

    // CREATE USER
    async createUser(userData: Partial<User>): Promise<UserDocument> {
        return this.usersRepository.create(userData);
    }

    // FIND USER BY EMAIL
    async findByEmail(email: string): Promise<UserDocument | null> {
        return this.usersRepository.findByEmail(email);
    }

    // FIND USER BY EMAIL WITH PASSWORD
    async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
        return this.usersRepository.findByEmailWithPassword(email);
    }

    // FIND USER BY ID
    async findById(id: string | Types.ObjectId): Promise<UserDocument | null> {
        return this.usersRepository.findById(id);
    }

    // FIND USER WITH ACTIVATION DETAILS
    async findByEmailWithActivationDetails(email: string): Promise<UserDocument | null> {
        return this.usersRepository.findByEmailWithActivationDetails(email);
    }

    // UPDATE USER
    async updateUser(
        userId: Types.ObjectId,
        updateData: Partial<User>,
    ): Promise<UserDocument | null> {
        return this.usersRepository.updateUser(userId, updateData);
    }

    // FIND USER BY ACTIVATION TOKEN
    async findByActivationTokenHash(tokenHash: string): Promise<UserDocument | null> {
        return this.usersRepository.findByActivationTokenHash(tokenHash);
    }

    // ACTIVATE USER
    async activateUser(
        userId: Types.ObjectId,
        hashedPassword: string,
    ): Promise<UserDocument | null> {
        return this.usersRepository.activateUser(userId, hashedPassword);
    }

    // FIND USER BY PASSWORD RESET TOKEN
    async findByPasswordResetTokenHash(tokenHash: string): Promise<UserDocument | null> {
        return this.usersRepository.findByPasswordResetTokenHash(tokenHash);
    }

    // RESET USER PASSWORD
    async resetUserPassword(
        userId: Types.ObjectId,
        hashedPassword: string,
    ): Promise<UserDocument | null> {
        return this.usersRepository.resetUserPassword(userId, hashedPassword);
    }

    // GET MY ACCOUNT
    async getMyAccount(userId: Types.ObjectId) {
        const user = await this.usersRepository.findById(userId);

        if (!user) {
            throw new NotFoundException('User account not found.');
        }

        return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            isSuperAdmin: user.isSuperAdmin,
            isActive: user.isActive,
            isEmailVerified: user.isEmailVerified,
            createdAt: user.get('createdAt'),
        };
    }

    // UPDATE PROFILE NAME
    async updateProfile(userId: Types.ObjectId, updateProfileDto: UpdateProfileDto) {
        const user = await this.usersRepository.updateUser(userId, {
            name: updateProfileDto.name.trim(),
        });

        if (!user) {
            throw new NotFoundException('User account not found.');
        }

        return {
            message: 'Profile updated successfully.',
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
            },
        };
    }

    // CHANGE PASSWORD
    async changePassword(
        userId: Types.ObjectId,
        changePasswordDto: ChangePasswordDto,
    ): Promise<{ message: string }> {
        const user = await this.usersRepository.findByIdWithPassword(userId);

        if (!user || !user.password) {
            throw new NotFoundException('User account not found.');
        }

        const isPasswordValid = await bcrypt.compare(
            changePasswordDto.currentPassword,
            user.password,
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException('Current password is incorrect.');
        }

        if (changePasswordDto.newPassword !== changePasswordDto.confirmPassword) {
            throw new BadRequestException('New password and confirm password do not match.');
        }

        if (changePasswordDto.currentPassword === changePasswordDto.newPassword) {
            throw new BadRequestException(
                'New password must be different from your current password.',
            );
        }

        const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 12);

        const updatedUser = await this.usersRepository.changeUserPassword(userId, hashedPassword);

        if (!updatedUser) {
            throw new BadRequestException('Unable to change password.');
        }

        return {
            message: 'Password changed successfully.',
        };
    }
}
