import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { WorkspacesService } from './workspaces.service.js';
import { WorkspacesController } from './workspaces.controller.js';
import { WorkspacesRepository } from './repositories/workspaces.repository.js';

import { Workspace, WorkspaceSchema } from './schemas/workspace.schema.js';

import {
    WorkspaceMember,
    WorkspaceMemberSchema,
} from '../workspace-members/schemas/workspace-member.schema.js';

import { Contact, ContactSchema } from '../contacts/schemas/contact.schema.js';

import { Template, TemplateSchema } from '../templates/schemas/template.schema.js';

import { AuthModule } from '../auth/auth.module.js';
import { UsersModule } from '../users/users.module.js';

@Module({
    imports: [
        AuthModule,
        UsersModule,
        MongooseModule.forFeature([
            { name: Workspace.name, schema: WorkspaceSchema },
            { name: WorkspaceMember.name, schema: WorkspaceMemberSchema },
            { name: Contact.name, schema: ContactSchema },
            { name: Template.name, schema: TemplateSchema },
        ]),
    ],
    providers: [WorkspacesService, WorkspacesRepository],
    controllers: [WorkspacesController],
    exports: [WorkspacesService],
})
export class WorkspacesModule {}
