import type { Request } from 'express';
import { Types } from 'mongoose';
import type { CampaignMessageStatus } from '../common/enums/campaign-message-status.enum.js';

export interface AuthenticatedRequest extends Request {
    user: {
        sub: string;
        email: string;
    };
}

export interface CreateCampaignMessageData {
    campaignId: Types.ObjectId;
    contactId: Types.ObjectId;
    recipientName: string;
    recipientEmail: string;
    recipientPhone: string;
    content: string;
    status: CampaignMessageStatus;
    sentAt?: Date;
    errorMessage?: string;
    workspaceId: Types.ObjectId;
    createdBy: Types.ObjectId;
}
