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
    BadRequestException,
} from '@nestjs/common';

import type { Request } from 'express';
import { Types } from 'mongoose';
import { WorkspacesService } from './workspaces.service.js';
import { CreateWorkspaceDto } from './dto/create-workspace.dto.js';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto.js';
import { WorkspaceDocument } from './schemas/workspace.schema.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { UsersService } from '../users/users.service.js';
interface AuthenticatedRequest extends Request {
    user: {
        sub: string;
        email: string;
    };
}

@Controller('workspaces')
@UseGuards(JwtAuthGuard)
export class WorkspacesController {
    constructor(
        private readonly workspacesService: WorkspacesService,
        private readonly usersService: UsersService,
    ) {}

    // CREATE
    @Post()
    async createWorkspace(
        @Body() dto: CreateWorkspaceDto,
        @Req() request: AuthenticatedRequest,
    ): Promise<WorkspaceDocument> {
        const ownerId = new Types.ObjectId(request.user.sub);

        return this.workspacesService.createWorkspace(dto.name, ownerId);
    }

    // GET ALL WORKSPACES
    @Get()
    async findMyWorkspaces(@Req() request: AuthenticatedRequest): Promise<WorkspaceDocument[]> {
        const userId = new Types.ObjectId(request.user.sub);

        const user = await this.usersService.findById(userId);

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        if (user.isSuperAdmin) {
            return this.workspacesService.findAllWorkspaces();
        }

        return this.workspacesService.findByOwner(userId);
    }

    // CHECK WORKSPACE PERMISSION
    private async checkWorkspacePermission(
        workspaceId: Types.ObjectId,
        request: AuthenticatedRequest,
    ): Promise<void> {
        const userId = new Types.ObjectId(request.user.sub);

        const user = await this.usersService.findById(userId);

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        const workspace = await this.workspacesService.findById(workspaceId);

        if (!workspace) {
            throw new UnauthorizedException('Workspace not found');
        }

        if (!user.isSuperAdmin && workspace.ownerId.toString() !== userId.toString()) {
            throw new ForbiddenException('You are not authorized to manage this workspace');
        }
    }

    // UPDATE
    @Patch(':id')
    async updateWorkspace(
        @Param('id') id: string,
        @Body() dto: UpdateWorkspaceDto,
        @Req() request: AuthenticatedRequest,
    ): Promise<WorkspaceDocument> {
        const workspaceId = this.validateMongoId(id);

        await this.checkWorkspacePermission(workspaceId, request);

        return this.workspacesService.updateWorkspace(workspaceId, dto.name);
    }

    // DELETE
    @Delete(':id')
    async deleteWorkspace(
        @Param('id') id: string,
        @Req() request: AuthenticatedRequest,
    ): Promise<{ message: string }> {
        const workspaceId = this.validateMongoId(id);

        await this.checkWorkspacePermission(workspaceId, request);

        await this.workspacesService.deleteWorkspace(workspaceId);

        return {
            message: 'Workspace deleted successfully',
        };
    }

    private validateMongoId(id: string): Types.ObjectId {
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid workspace ID');
        }

        return new Types.ObjectId(id);
    }
}
