import type { Request } from 'express';
import { Types } from 'mongoose';
import type { CampaignStatus } from '../common/enums/campaign-status.enum.js';
import type { ContactTag } from '../common/enums/contact-tag.enum.js';

export interface AuthenticatedRequest extends Request {
    user: {
        sub: string;
        email: string;
    };
}

export interface CreateCampaignData {
    name: string;
    templateId: Types.ObjectId;
    targetTags: ContactTag[];
    status: CampaignStatus;
    scheduledAt?: Date;
    workspaceId: Types.ObjectId;
    createdBy: Types.ObjectId;
}
