import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Campaign } from '../schemas/campaign.schema.js';
import { BaseRepository } from '../../common/repositories/base.repository.js';

@Injectable()
export class CampaignsRepository extends BaseRepository<Campaign> {
    constructor(
        @InjectModel(Campaign.name)
        campaignModel: Model<Campaign>,
    ) {
        super(campaignModel);
    }
}
