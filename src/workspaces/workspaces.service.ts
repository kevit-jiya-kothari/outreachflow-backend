import {
    Injectable,
    ConflictException,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { WorkspacesRepository, CreateWorkspaceData } from './repositories/workspaces.repository.js';
import { WorkspaceDocument } from './schemas/workspace.schema.js';
import { WorkspaceMember } from '../workspace-members/schemas/workspace-member.schema.js';
import { Contact } from '../contacts/schemas/contact.schema.js';
import { Template } from '../templates/schemas/template.schema.js';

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

    // CREATE WORKSPACE
    async createWorkspace(name: string, ownerId: Types.ObjectId): Promise<WorkspaceDocument> {
        const slug = name.toLowerCase().trim().replace(/\s+/g, '-');

        const existingWorkspace = await this.workspacesRepository.findOne({ slug });

        if (existingWorkspace) {
            throw new ConflictException('Workspace already exists');
        }

        const data: CreateWorkspaceData = {
            name,
            slug,
            ownerId,
        };

        return this.workspacesRepository.create(data);
    }

    // FIND BY ID
    async findById(id: Types.ObjectId): Promise<WorkspaceDocument | null> {
        return this.workspacesRepository.findById(id);
    }

    // FIND BY OWNER
    async findByOwner(ownerId: Types.ObjectId): Promise<WorkspaceDocument[]> {
        return this.workspacesRepository.findAll({ ownerId });
    }

    // FIND ALL
    async findAllWorkspaces(): Promise<WorkspaceDocument[]> {
        return this.workspacesRepository.findAll({});
    }

    // UPDATE WORKSPACE
    async updateWorkspace(id: Types.ObjectId, name: string): Promise<WorkspaceDocument> {
        const workspace = await this.workspacesRepository.findById(id);

        if (!workspace) {
            throw new NotFoundException('Workspace not found');
        }

        const slug = name.toLowerCase().trim().replace(/\s+/g, '-');

        const existingWorkspace = await this.workspacesRepository.findOne({
            slug,
        });

        if (existingWorkspace && existingWorkspace._id.toString() !== id.toString()) {
            throw new ConflictException('Workspace name already exists');
        }

        const updatedWorkspace = await this.workspacesRepository.update(
            id,
            {},
            {
                name,
                slug,
            },
        );

        if (!updatedWorkspace) {
            throw new NotFoundException('Workspace not found');
        }

        return updatedWorkspace;
    }

    // DELETE WORKSPACE
    async deleteWorkspace(id: Types.ObjectId): Promise<void> {
        const workspace = await this.workspacesRepository.findById(id);

        if (!workspace) {
            throw new NotFoundException('Workspace not found');
        }

        const [membersCount, contactsCount, templatesCount] = await Promise.all([
            this.workspaceMemberModel.countDocuments({ workspaceId: id }),
            this.contactModel.countDocuments({ workspaceId: id }),
            this.templateModel.countDocuments({ workspaceId: id }),
        ]);

        if (membersCount > 0 || contactsCount > 0 || templatesCount > 0) {
            throw new BadRequestException(
                'Cannot delete this workspace because it contains members, contacts, or templates. Remove the associated records first.',
            );
        }

        await this.workspacesRepository.delete(id);
    }
}
