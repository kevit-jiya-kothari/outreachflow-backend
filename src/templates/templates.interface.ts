import type { Request } from 'express';
import { Types } from 'mongoose';

export interface MulterFile {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
    size: number;
}

export interface AuthenticatedRequest extends Request {
    user: {
        sub: string;
        email: string;
    };
}

export interface ImageUploadResponse {
    imageUrl: string;
    imageName: string;
    imagePublicId: string;
    imageUploadedAt: string;
}

export interface CreateTemplateData {
    name: string;
    type: 'text' | 'image';
    content: string;

    imageUrl?: string;
    imageName?: string;
    imagePublicId?: string;
    imageUploadedAt?: Date;

    workspaceId: Types.ObjectId;
    createdBy: Types.ObjectId;
}
