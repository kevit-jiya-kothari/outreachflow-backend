import { Controller, Post, Get, Patch, Delete, Body, Param, Req, UseGuards } from '@nestjs/common';
import { Types } from 'mongoose';
import { WorkspaceMembersService } from './workspace-members.service.js';
import { AddWorkspaceMemberDto } from './dto/add-workspace-member.dto.js';
import { UpdateWorkspaceMemberDto } from './dto/update-workspace-member.dto.js';
import type { WorkspaceMemberDocument } from './schemas/workspace-member.schema.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';
import type { AuthenticatedRequest } from './workspace-members.interface.js';
import { WORKSPACE_MEMBER_ERRORS } from './workspace-member-error.js';

@Controller('workspace-members')
@UseGuards(JwtAuthGuard)
export class WorkspaceMembersController {
    constructor(private readonly membersService: WorkspaceMembersService) {}

    @Get('my-workspaces')
    async getMyWorkspaces(@Req() request: AuthenticatedRequest): Promise<unknown[]> {
        const userId = new ParseObjectIdPipe().transform(request.user.sub);

        return this.membersService.getUserWorkspaces(userId);
    }

    @Post(':workspaceId')
    async addMember(
        @Param('workspaceId', new ParseObjectIdPipe(WORKSPACE_MEMBER_ERRORS.INVALID_ADD_MEMBER_ID))
        workspaceId: Types.ObjectId,
        @Body() dto: AddWorkspaceMemberDto,
        @Req() request: AuthenticatedRequest,
    ): Promise<WorkspaceMemberDocument> {
        const requestingUserId = new ParseObjectIdPipe(
            WORKSPACE_MEMBER_ERRORS.INVALID_ADD_MEMBER_ID,
        ).transform(request.user.sub);

        return this.membersService.addMember(
            workspaceId,
            requestingUserId,
            dto.name,
            dto.email,
            dto.role,
        );
    }

    @Get(':workspaceId')
    async getWorkspaceMembers(
        @Param('workspaceId', new ParseObjectIdPipe(WORKSPACE_MEMBER_ERRORS.INVALID_WORKSPACE_ID))
        workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<unknown[]> {
        const requestingUserId = new ParseObjectIdPipe(
            WORKSPACE_MEMBER_ERRORS.INVALID_WORKSPACE_ID,
        ).transform(request.user.sub);

        return this.membersService.getWorkspaceMembers(workspaceId, requestingUserId);
    }

    @Patch(':workspaceId/:memberId')
    async updateMemberRole(
        @Param(
            'workspaceId',
            new ParseObjectIdPipe(WORKSPACE_MEMBER_ERRORS.INVALID_WORKSPACE_OR_MEMBER_ID),
        )
        workspaceId: Types.ObjectId,
        @Param(
            'memberId',
            new ParseObjectIdPipe(WORKSPACE_MEMBER_ERRORS.INVALID_WORKSPACE_OR_MEMBER_ID),
        )
        memberId: Types.ObjectId,
        @Body() dto: UpdateWorkspaceMemberDto,
        @Req() request: AuthenticatedRequest,
    ): Promise<WorkspaceMemberDocument> {
        const requestingUserId = new ParseObjectIdPipe(
            WORKSPACE_MEMBER_ERRORS.INVALID_WORKSPACE_OR_MEMBER_ID,
        ).transform(request.user.sub);

        return this.membersService.updateMemberRole(
            workspaceId,
            memberId,
            requestingUserId,
            dto.role,
        );
    }

    @Delete(':workspaceId/:memberId')
    async removeMember(
        @Param(
            'workspaceId',
            new ParseObjectIdPipe(WORKSPACE_MEMBER_ERRORS.INVALID_WORKSPACE_OR_MEMBER_ID),
        )
        workspaceId: Types.ObjectId,
        @Param(
            'memberId',
            new ParseObjectIdPipe(WORKSPACE_MEMBER_ERRORS.INVALID_WORKSPACE_OR_MEMBER_ID),
        )
        memberId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<WorkspaceMemberDocument> {
        const requestingUserId = new ParseObjectIdPipe(
            WORKSPACE_MEMBER_ERRORS.INVALID_WORKSPACE_OR_MEMBER_ID,
        ).transform(request.user.sub);

        return this.membersService.removeMember(workspaceId, memberId, requestingUserId);
    }
}
