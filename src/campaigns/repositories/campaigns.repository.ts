import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Campaign } from '../schemas/campaign.schema.js';
import { BaseRepository } from '../../common/repositories/base.repository.js';
import { CampaignStatus } from '../../common/enums/campaign-status.enum.js';
import { ContactTag } from '../../common/enums/contact-tag.enum.js';

export interface CreateCampaignData {
    name: string;
    templateId: Types.ObjectId;
    targetTags: ContactTag[];
    status: CampaignStatus;
    scheduledAt?: Date;
    workspaceId: Types.ObjectId;
    createdBy: Types.ObjectId;
}

@Injectable()
export class CampaignsRepository extends BaseRepository<Campaign> {
    constructor(
        @InjectModel(Campaign.name)
        campaignModel: Model<Campaign>,
    ) {
        super(campaignModel);
    }
}
