import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { CampaignsModule } from '../campaigns/campaigns.module.js';
import { ContactsModule } from '../contacts/contacts.module.js';
import { TemplatesModule } from '../templates/templates.module.js';
import { EmailModule } from '../email/email.module.js';
import { CampaignMessage, CampaignMessageSchema } from './schemas/campaign-message.schema.js';

import { CampaignMessagesController } from './campaign-messages.controller.js';
import { CampaignMessagesService } from './campaign-messages.service.js';
import { CampaignMessagesRepository } from './repositories/campaign-messages.repository.js';

@Module({
    imports: [
        AuthModule,
        CampaignsModule,
        ContactsModule,
        TemplatesModule,
        EmailModule,
        MongooseModule.forFeature([
            {
                name: CampaignMessage.name,
                schema: CampaignMessageSchema,
            },
        ]),
    ],
    controllers: [CampaignMessagesController],
    providers: [CampaignMessagesService, CampaignMessagesRepository],
    exports: [CampaignMessagesService],
})
export class CampaignMessagesModule {}
