import {
    Controller,
    Post,
    Get,
    Patch,
    Delete,
    Param,
    Body,
    Req,
    UseGuards,
    UnauthorizedException,
    ForbiddenException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { WorkspacesService } from './workspaces.service.js';
import { CreateWorkspaceDto } from './dto/create-workspace.dto.js';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto.js';
import { WorkspaceDocument } from './schemas/workspace.schema.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { UsersService } from '../users/users.service.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';
import type { AuthenticatedRequest } from './workspaces.interface.js';
import { WORKSPACE_ERRORS } from './workspace-error.js';

@Controller('workspaces')
@UseGuards(JwtAuthGuard)
export class WorkspacesController {
    constructor(
        private readonly workspacesService: WorkspacesService,
        private readonly usersService: UsersService,
    ) {}

    @Post()
    async createWorkspace(
        @Body() dto: CreateWorkspaceDto,
        @Req() request: AuthenticatedRequest,
    ): Promise<WorkspaceDocument> {
        const ownerId = new ParseObjectIdPipe().transform(request.user.sub);

        return this.workspacesService.createWorkspace(dto.name, ownerId);
    }

    @Get()
    async findMyWorkspaces(@Req() request: AuthenticatedRequest): Promise<WorkspaceDocument[]> {
        const userId = new ParseObjectIdPipe().transform(request.user.sub);

        const user = await this.usersService.findById(userId);

        if (!user) {
            throw new UnauthorizedException(WORKSPACE_ERRORS.USER_NOT_FOUND);
        }

        if (user.isSuperAdmin) {
            return this.workspacesService.findAllWorkspaces();
        }

        return this.workspacesService.findByOwner(userId);
    }

    private async checkWorkspacePermission(
        workspaceId: Types.ObjectId,
        request: AuthenticatedRequest,
    ): Promise<void> {
        const userId = new ParseObjectIdPipe().transform(request.user.sub);

        const user = await this.usersService.findById(userId);

        if (!user) {
            throw new UnauthorizedException(WORKSPACE_ERRORS.USER_NOT_FOUND);
        }

        const workspace = await this.workspacesService.findById(workspaceId);

        if (!workspace) {
            throw new UnauthorizedException(WORKSPACE_ERRORS.NOT_FOUND);
        }

        if (!user.isSuperAdmin && workspace.ownerId.toString() !== userId.toString()) {
            throw new ForbiddenException(WORKSPACE_ERRORS.NOT_AUTHORIZED);
        }
    }

    @Patch(':id')
    async updateWorkspace(
        @Param('id', new ParseObjectIdPipe(WORKSPACE_ERRORS.INVALID_ID))
        workspaceId: Types.ObjectId,
        @Body() dto: UpdateWorkspaceDto,
        @Req() request: AuthenticatedRequest,
    ): Promise<WorkspaceDocument> {
        await this.checkWorkspacePermission(workspaceId, request);

        return this.workspacesService.updateWorkspace(workspaceId, dto.name);
    }

    @Delete(':id')
    async deleteWorkspace(
        @Param('id', new ParseObjectIdPipe(WORKSPACE_ERRORS.INVALID_ID))
        workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<{ message: string }> {
        await this.checkWorkspacePermission(workspaceId, request);

        await this.workspacesService.deleteWorkspace(workspaceId);

        return {
            message: 'Workspace deleted successfully',
        };
    }
}
