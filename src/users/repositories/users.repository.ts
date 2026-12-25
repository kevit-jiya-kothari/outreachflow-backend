import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { BaseRepository } from '../../common/repositories/base.repository.js';
import { User, UserDocument } from '../schemas/user.schema.js';

@Injectable()
export class UsersRepository extends BaseRepository<User> {
    constructor(
        @InjectModel(User.name)
        private readonly userModel: Model<User>,
    ) {
        super(userModel);
    }

    async findByEmail(email: string): Promise<UserDocument | null> {
        const normalizedEmail = email.trim().toLowerCase();

        return this.userModel.findOne({ email: normalizedEmail }).exec();
    }

    async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
        const normalizedEmail = email.trim().toLowerCase();

        return this.userModel.findOne({ email: normalizedEmail }).select('+password').exec();
    }

    async findById(id: string | Types.ObjectId): Promise<UserDocument | null> {
        return this.userModel.findById(id).exec();
    }

    async findByIdWithPassword(userId: Types.ObjectId): Promise<UserDocument | null> {
        return this.userModel.findById(userId).select('+password').exec();
    }

    async findByEmailWithActivationDetails(email: string): Promise<UserDocument | null> {
        const normalizedEmail = email.trim().toLowerCase();

        return this.userModel
            .findOne({ email: normalizedEmail })
            .select('+activationTokenHash +activationTokenExpiresAt')
            .exec();
    }

    async findByActivationTokenHash(tokenHash: string): Promise<UserDocument | null> {
        return this.userModel
            .findOne({ activationTokenHash: tokenHash })
            .select('+activationTokenHash +activationTokenExpiresAt')
            .exec();
    }

    async findByPasswordResetTokenHash(tokenHash: string): Promise<UserDocument | null> {
        return this.userModel
            .findOne({ passwordResetTokenHash: tokenHash })
            .select('+passwordResetTokenHash +passwordResetTokenExpiresAt')
            .exec();
    }

    async updateUser(
        userId: Types.ObjectId,
        updateData: Partial<User>,
    ): Promise<UserDocument | null> {
        return this.userModel
            .findByIdAndUpdate(userId, updateData, {
                new: true,
                runValidators: true,
            })
            .exec();
    }

    async activateUser(
        userId: Types.ObjectId,
        hashedPassword: string,
    ): Promise<UserDocument | null> {
        return this.userModel
            .findByIdAndUpdate(
                userId,
                {
                    $set: {
                        password: hashedPassword,
                        isActive: true,
                        isEmailVerified: true,
                    },
                    $unset: {
                        activationTokenHash: 1,
                        activationTokenExpiresAt: 1,
                    },
                },
                {
                    new: true,
                    runValidators: true,
                },
            )
            .exec();
    }

    async resetUserPassword(
        userId: Types.ObjectId,
        hashedPassword: string,
    ): Promise<UserDocument | null> {
        return this.userModel
            .findByIdAndUpdate(
                userId,
                {
                    $set: {
                        password: hashedPassword,
                    },
                    $unset: {
                        passwordResetTokenHash: 1,
                        passwordResetTokenExpiresAt: 1,
                    },
                },
                {
                    new: true,
                    runValidators: true,
                },
            )
            .exec();
    }

    async changeUserPassword(
        userId: Types.ObjectId,
        hashedPassword: string,
    ): Promise<UserDocument | null> {
        return this.userModel
            .findByIdAndUpdate(
                userId,
                {
                    $set: {
                        password: hashedPassword,
                    },
                    $unset: {
                        passwordResetTokenHash: 1,
                        passwordResetTokenExpiresAt: 1,
                    },
                },
                {
                    new: true,
                    runValidators: true,
                },
            )
            .exec();
    }
}
