import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { CampaignMessageStatus } from '../../common/enums/campaign-message-status.enum.js';

export type CampaignMessageDocument = HydratedDocument<CampaignMessage>;

@Schema({ timestamps: true })
export class CampaignMessage {
    @Prop({
        type: Types.ObjectId,
        ref: 'Campaign',
        required: true,
    })
    campaignId: Types.ObjectId;

    @Prop({
        type: Types.ObjectId,
        ref: 'Contact',
        required: true,
    })
    contactId: Types.ObjectId;

    // Recipient details stored as a snapshot
    @Prop({ required: true, trim: true })
    recipientName: string;

    @Prop({ required: true, trim: true, lowercase: true })
    recipientEmail: string;

    @Prop({ required: true, trim: true })
    recipientPhone: string;

    // Message content copied from the selected template
    @Prop({ required: true, trim: true })
    content: string;

    @Prop({
        type: String,
        enum: Object.values(CampaignMessageStatus),
        default: CampaignMessageStatus.PENDING,
    })
    status: CampaignMessageStatus;

    @Prop({ type: Date })
    sentAt?: Date;

    @Prop({ trim: true })
    errorMessage?: string;

    @Prop({
        type: Types.ObjectId,
        ref: 'Workspace',
        required: true,
    })
    workspaceId: Types.ObjectId;

    @Prop({
        type: Types.ObjectId,
        ref: 'User',
        required: true,
    })
    createdBy: Types.ObjectId;
}

export const CampaignMessageSchema = SchemaFactory.createForClass(CampaignMessage);
