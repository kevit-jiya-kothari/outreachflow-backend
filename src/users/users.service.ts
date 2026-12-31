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
import { USER_ERRORS } from './user-error.js';

@Injectable()
export class UsersService {
    constructor(
        private readonly usersRepository: UsersRepository,
        private readonly emailService: EmailService,
    ) {}

    async createUser(userData: Partial<User>): Promise<UserDocument> {
        return this.usersRepository.create(userData);
    }

    async findByEmail(email: string): Promise<UserDocument | null> {
        return this.usersRepository.findByEmail(email);
    }

    async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
        return this.usersRepository.findByEmailWithPassword(email);
    }

    async findById(id: string | Types.ObjectId): Promise<UserDocument | null> {
        return this.usersRepository.findById(id);
    }

    async findByEmailWithActivationDetails(email: string): Promise<UserDocument | null> {
        return this.usersRepository.findByEmailWithActivationDetails(email);
    }

    async updateUser(
        userId: Types.ObjectId,
        updateData: Partial<User>,
    ): Promise<UserDocument | null> {
        return this.usersRepository.updateUser(userId, updateData);
    }

    async findByActivationTokenHash(tokenHash: string): Promise<UserDocument | null> {
        return this.usersRepository.findByActivationTokenHash(tokenHash);
    }

    async activateUser(
        userId: Types.ObjectId,
        hashedPassword: string,
    ): Promise<UserDocument | null> {
        return this.usersRepository.activateUser(userId, hashedPassword);
    }

    async findByPasswordResetTokenHash(tokenHash: string): Promise<UserDocument | null> {
        return this.usersRepository.findByPasswordResetTokenHash(tokenHash);
    }

    async resetUserPassword(
        userId: Types.ObjectId,
        hashedPassword: string,
    ): Promise<UserDocument | null> {
        return this.usersRepository.resetUserPassword(userId, hashedPassword);
    }

    async getMyAccount(userId: Types.ObjectId) {
        const user = await this.usersRepository.findById(userId);

        if (!user) {
            throw new NotFoundException(USER_ERRORS.ACCOUNT_NOT_FOUND);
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

    async updateProfile(userId: Types.ObjectId, updateProfileDto: UpdateProfileDto) {
        const user = await this.usersRepository.updateUser(userId, {
            name: updateProfileDto.name.trim(),
        });

        if (!user) {
            throw new NotFoundException(USER_ERRORS.ACCOUNT_NOT_FOUND);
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

    async changePassword(
        userId: Types.ObjectId,
        changePasswordDto: ChangePasswordDto,
    ): Promise<{ message: string }> {
        const user = await this.usersRepository.findByIdWithPassword(userId);

        if (!user || !user.password) {
            throw new NotFoundException(USER_ERRORS.ACCOUNT_NOT_FOUND);
        }

        const isPasswordValid = await bcrypt.compare(
            changePasswordDto.currentPassword,
            user.password,
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException(USER_ERRORS.CURRENT_PASSWORD_INCORRECT);
        }

        if (changePasswordDto.newPassword !== changePasswordDto.confirmPassword) {
            throw new BadRequestException(USER_ERRORS.PASSWORD_MISMATCH);
        }

        if (changePasswordDto.currentPassword === changePasswordDto.newPassword) {
            throw new BadRequestException(USER_ERRORS.PASSWORD_MUST_BE_DIFFERENT);
        }

        const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 12);

        const updatedUser = await this.usersRepository.changeUserPassword(userId, hashedPassword);

        if (!updatedUser) {
            throw new BadRequestException(USER_ERRORS.PASSWORD_CHANGE_FAILED);
        }

        return {
            message: 'Password changed successfully.',
        };
    }
}
