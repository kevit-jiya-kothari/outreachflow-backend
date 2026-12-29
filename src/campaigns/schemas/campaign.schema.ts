import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { CampaignStatus } from '../../common/enums/campaign-status.enum.js';
import { ContactTag } from '../../common/enums/contact-tag.enum.js';

export type CampaignDocument = HydratedDocument<Campaign>;

@Schema({ timestamps: true })
export class Campaign {
    @Prop({ required: true, trim: true })
    name: string;

    @Prop({
        type: Types.ObjectId,
        ref: 'Template',
        required: true,
    })
    templateId: Types.ObjectId;

    @Prop({
        type: [String],
        enum: Object.values(ContactTag),
        default: [],
    })
    targetTags: ContactTag[];

    @Prop({
        type: String,
        enum: Object.values(CampaignStatus),
        default: CampaignStatus.DRAFT,
    })
    status: CampaignStatus;

    @Prop({ required: true })
    scheduledAt?: Date;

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

    @Prop({ type: Date })
    completedAt?: Date;
}

export const CampaignSchema = SchemaFactory.createForClass(Campaign);
