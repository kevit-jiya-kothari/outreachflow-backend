import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { ContactTag } from '../../common/enums/contact-tag.enum.js';

export type ContactDocument = HydratedDocument<Contact>;

@Schema()
export class Contact {
    @Prop({ required: true, trim: true })
    name: string;

    @Prop({ required: true, trim: true, lowercase: true })
    email: string;

    @Prop({ required: true, trim: true })
    phone: string;

    @Prop({
        type: [String],
        enum: Object.values(ContactTag),
        default: [],
    })
    tags: ContactTag[];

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

export const ContactSchema = SchemaFactory.createForClass(Contact);
