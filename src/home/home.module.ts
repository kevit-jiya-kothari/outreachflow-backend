import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { HomeController } from './home.controller.js';
import { HomeService } from './home.service.js';
import { HomeRepository } from './repositories/home.repository.js';

import { User, UserSchema } from '../users/schemas/user.schema.js';
import { Contact, ContactSchema } from '../contacts/schemas/contact.schema.js';
import { Template, TemplateSchema } from '../templates/schemas/template.schema.js';
import { Campaign, CampaignSchema } from '../campaigns/schemas/campaign.schema.js';
import {
    CampaignMessage,
    CampaignMessageSchema,
} from '../campaign-messages/schemas/campaign-message.schema.js';

import { AuthModule } from '../auth/auth.module.js';
import { WorkspaceMembersModule } from '../workspace-members/workspace-members.module.js';

@Module({
    imports: [
        AuthModule,
        WorkspaceMembersModule,
        MongooseModule.forFeature([
            { name: User.name, schema: UserSchema },
            { name: Contact.name, schema: ContactSchema },
            { name: Template.name, schema: TemplateSchema },
            { name: Campaign.name, schema: CampaignSchema },
            { name: CampaignMessage.name, schema: CampaignMessageSchema },
        ]),
    ],
    controllers: [HomeController],
    providers: [HomeService, HomeRepository],
})
export class HomeModule {}
