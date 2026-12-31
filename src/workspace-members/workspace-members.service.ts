import {
    Injectable,
    ConflictException,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { randomBytes, createHash } from 'crypto';
import { WorkspaceMembersRepository } from './repositories/workspace-members.repository.js';
import { WorkspacesService } from '../workspaces/workspaces.service.js';
import type { WorkspaceMemberDocument } from './schemas/workspace-member.schema.js';
import { UsersService } from '../users/users.service.js';
import { EmailService } from '../email/email.service.js';
import { WorkspaceMemberRole } from '../common/enums/workspace-member-role.enum.js';
import { WORKSPACE_MEMBER_ERRORS } from './workspace-member-error.js';

@Injectable()
export class WorkspaceMembersService {
    constructor(
        private readonly membersRepository: WorkspaceMembersRepository,
        private readonly workspacesService: WorkspacesService,
        private readonly usersService: UsersService,
        private readonly emailService: EmailService,
    ) {}

    private async isSuperAdmin(userId: Types.ObjectId): Promise<boolean> {
        const user = await this.usersService.findById(userId);

        return user?.isSuperAdmin === true;
    }

    async addMember(
        workspaceId: Types.ObjectId,
        requestingUserId: Types.ObjectId,
        name: string,
        email: string,
        role: WorkspaceMemberRole = WorkspaceMemberRole.VIEWER,
    ): Promise<WorkspaceMemberDocument> {
        if (!(await this.isSuperAdmin(requestingUserId))) {
            throw new ForbiddenException(WORKSPACE_MEMBER_ERRORS.ONLY_SUPER_ADMIN_ADD);
        }

        const workspace = await this.workspacesService.findById(workspaceId);

        if (!workspace) {
            throw new NotFoundException(WORKSPACE_MEMBER_ERRORS.WORKSPACE_NOT_FOUND);
        }

        const normalizedEmail = email.trim().toLowerCase();

        let user = await this.usersService.findByEmailWithActivationDetails(normalizedEmail);

        let activationToken: string | null = null;

        if (!user) {
            activationToken = randomBytes(32).toString('hex');

            const activationTokenHash = createHash('sha256').update(activationToken).digest('hex');

            const activationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

            user = await this.usersService.createUser({
                name: name.trim(),
                email: normalizedEmail,
                isSuperAdmin: false,
                isActive: false,
                isEmailVerified: false,
                activationTokenHash,
                activationTokenExpiresAt,
            });
        } else if (!user.isActive || !user.isEmailVerified) {
            const tokenExpired =
                !user.activationTokenExpiresAt ||
                user.activationTokenExpiresAt.getTime() <= Date.now();

            const tokenMissing = !user.activationTokenHash;

            if (tokenExpired || tokenMissing) {
                activationToken = randomBytes(32).toString('hex');

                const activationTokenHash = createHash('sha256')
                    .update(activationToken)
                    .digest('hex');

                const activationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

                await this.usersService.updateUser(user._id, {
                    activationTokenHash,
                    activationTokenExpiresAt,
                });
            }
        }

        const existingMember = await this.membersRepository.findOne({
            workspaceId,
            userId: user._id,
        });

        if (existingMember) {
            throw new ConflictException(WORKSPACE_MEMBER_ERRORS.USER_ALREADY_MEMBER);
        }

        const membership = await this.membersRepository.create({
            workspaceId,
            userId: user._id,
            role,
        });

        if (activationToken) {
            await this.emailService.sendActivationEmail(
                normalizedEmail,
                user.name,
                activationToken,
            );
        }

        return membership;
    }

    async updateMemberRole(
        workspaceId: Types.ObjectId,
        memberId: Types.ObjectId,
        requestingUserId: Types.ObjectId,
        role: WorkspaceMemberRole,
    ): Promise<WorkspaceMemberDocument> {
        if (!(await this.isSuperAdmin(requestingUserId))) {
            throw new ForbiddenException(WORKSPACE_MEMBER_ERRORS.ONLY_SUPER_ADMIN_UPDATE);
        }

        const targetMember = await this.membersRepository.findOne({
            _id: memberId,
            workspaceId,
        });

        if (!targetMember) {
            throw new NotFoundException(WORKSPACE_MEMBER_ERRORS.MEMBER_NOT_FOUND);
        }

        const updatedMember = await this.membersRepository.update(
            memberId,
            { workspaceId },
            { role },
        );

        if (!updatedMember) {
            throw new NotFoundException(WORKSPACE_MEMBER_ERRORS.MEMBER_NOT_FOUND);
        }

        return updatedMember;
    }

    async getWorkspaceMembers(
        workspaceId: Types.ObjectId,
        requestingUserId: Types.ObjectId,
    ): Promise<unknown[]> {
        const workspace = await this.workspacesService.findById(workspaceId);

        if (!workspace) {
            throw new NotFoundException(WORKSPACE_MEMBER_ERRORS.WORKSPACE_NOT_FOUND);
        }

        const isAdmin = await this.isSuperAdmin(requestingUserId);

        if (!isAdmin) {
            const membership = await this.membersRepository.findOne({
                workspaceId,
                userId: requestingUserId,
            });

            if (!membership) {
                throw new ForbiddenException(WORKSPACE_MEMBER_ERRORS.NOT_WORKSPACE_MEMBER);
            }
        }

        return this.membersRepository.findAllWithDetails({ workspaceId });
    }

    async getUserWorkspaces(userId: Types.ObjectId): Promise<unknown[]> {
        return this.membersRepository.findAllWithDetails({ userId });
    }

    async removeMember(
        workspaceId: Types.ObjectId,
        memberId: Types.ObjectId,
        requestingUserId: Types.ObjectId,
    ): Promise<WorkspaceMemberDocument> {
        if (!(await this.isSuperAdmin(requestingUserId))) {
            throw new ForbiddenException(WORKSPACE_MEMBER_ERRORS.ONLY_SUPER_ADMIN_REMOVE);
        }

        const targetMember = await this.membersRepository.findOne({
            _id: memberId,
            workspaceId,
        });

        if (!targetMember) {
            throw new NotFoundException(WORKSPACE_MEMBER_ERRORS.MEMBER_NOT_FOUND);
        }

        const deletedMember = await this.membersRepository.delete(memberId, { workspaceId });

        if (!deletedMember) {
            throw new NotFoundException(WORKSPACE_MEMBER_ERRORS.MEMBER_NOT_FOUND);
        }

        return deletedMember;
    }

    async isWorkspaceMember(workspaceId: Types.ObjectId, userId: Types.ObjectId): Promise<boolean> {
        const membership = await this.membersRepository.findOne({
            workspaceId,
            userId,
        });

        return membership !== null;
    }
}
