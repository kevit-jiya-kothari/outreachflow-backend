import type { Request } from 'express';
import { Types } from 'mongoose';

export interface AuthenticatedRequest extends Request {
    user: {
        sub: string;
        email: string;
    };
}

export interface CreateWorkspaceData {
    name: string;
    slug: string;
    ownerId: Types.ObjectId;
}
