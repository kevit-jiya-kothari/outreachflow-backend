import type { Request } from 'express';
import { Types } from 'mongoose';

export interface AuthenticatedRequest extends Request {
    user: {
        sub: string;
        email: string;
    };
}

export const CONTACT_TAGS = ['lead', 'premium', 'VIP'] as const;

export type ContactTag = (typeof CONTACT_TAGS)[number];

export interface CreateContactData {
    name: string;
    email: string;
    phone: string;
    tags?: ContactTag[];
    workspaceId: Types.ObjectId;
    createdBy: Types.ObjectId;
}
