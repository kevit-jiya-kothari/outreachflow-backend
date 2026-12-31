import {
    Injectable,
    ConflictException,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { WorkspacesRepository } from './repositories/workspaces.repository.js';
import type { CreateWorkspaceData } from './workspaces.interface.js';
import { WorkspaceDocument } from './schemas/workspace.schema.js';
import { WorkspaceMember } from '../workspace-members/schemas/workspace-member.schema.js';
import { Contact } from '../contacts/schemas/contact.schema.js';
import { Template } from '../templates/schemas/template.schema.js';
import { WORKSPACE_ERRORS } from './workspace-error.js';

@Injectable()
export class WorkspacesService {
    constructor(
        private readonly workspacesRepository: WorkspacesRepository,

        @InjectModel(WorkspaceMember.name)
        private readonly workspaceMemberModel: Model<WorkspaceMember>,

        @InjectModel(Contact.name)
        private readonly contactModel: Model<Contact>,

        @InjectModel(Template.name)
        private readonly templateModel: Model<Template>,
    ) {}

    async createWorkspace(name: string, ownerId: Types.ObjectId): Promise<WorkspaceDocument> {
        const slug = name.toLowerCase().trim().replace(/\s+/g, '-');

        const existingWorkspace = await this.workspacesRepository.findOne({ slug });

        if (existingWorkspace) {
            throw new ConflictException(WORKSPACE_ERRORS.ALREADY_EXISTS);
        }

        const data: CreateWorkspaceData = { name, slug, ownerId };

        return this.workspacesRepository.create(data);
    }

    async findById(id: Types.ObjectId): Promise<WorkspaceDocument | null> {
        return this.workspacesRepository.findById(id);
    }

    async findByOwner(ownerId: Types.ObjectId): Promise<WorkspaceDocument[]> {
        return this.workspacesRepository.findAll({ ownerId });
    }

    async findAllWorkspaces(): Promise<WorkspaceDocument[]> {
        return this.workspacesRepository.findAll({});
    }

    async updateWorkspace(id: Types.ObjectId, name: string): Promise<WorkspaceDocument> {
        const workspace = await this.workspacesRepository.findById(id);

        if (!workspace) {
            throw new NotFoundException(WORKSPACE_ERRORS.NOT_FOUND);
        }

        const slug = name.toLowerCase().trim().replace(/\s+/g, '-');

        const existingWorkspace = await this.workspacesRepository.findOne({ slug });

        if (existingWorkspace && existingWorkspace._id.toString() !== id.toString()) {
            throw new ConflictException(WORKSPACE_ERRORS.NAME_ALREADY_EXISTS);
        }

        const updatedWorkspace = await this.workspacesRepository.update(id, {}, { name, slug });

        if (!updatedWorkspace) {
            throw new NotFoundException(WORKSPACE_ERRORS.NOT_FOUND);
        }

        return updatedWorkspace;
    }

    async deleteWorkspace(id: Types.ObjectId): Promise<void> {
        const workspace = await this.workspacesRepository.findById(id);

        if (!workspace) {
            throw new NotFoundException(WORKSPACE_ERRORS.NOT_FOUND);
        }

        const [membersCount, contactsCount, templatesCount] = await Promise.all([
            this.workspaceMemberModel.countDocuments({ workspaceId: id }),
            this.contactModel.countDocuments({ workspaceId: id }),
            this.templateModel.countDocuments({ workspaceId: id }),
        ]);

        if (membersCount > 0 || contactsCount > 0 || templatesCount > 0) {
            throw new BadRequestException(WORKSPACE_ERRORS.CANNOT_DELETE_WITH_RECORDS);
        }

        await this.workspacesRepository.delete(id);
    }
}
