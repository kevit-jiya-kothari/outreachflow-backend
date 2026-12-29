import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { WorkspaceMemberRole } from '../../common/enums/workspace-member-role.enum.js';

export type WorkspaceMemberDocument = HydratedDocument<WorkspaceMember>;

@Schema({ timestamps: true })
export class WorkspaceMember {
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
    userId: Types.ObjectId;

    @Prop({
        type: String,
        enum: Object.values(WorkspaceMemberRole),
        default: WorkspaceMemberRole.VIEWER,
        required: true,
    })
    role: WorkspaceMemberRole;
}

export const WorkspaceMemberSchema = SchemaFactory.createForClass(WorkspaceMember);

WorkspaceMemberSchema.index({ userId: 1, workspaceId: 1 }, { unique: true });
