import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { Types, UpdateQuery } from 'mongoose';
import { TemplatesRepository } from './repositories/templates.repository.js';
import type { CreateTemplateData } from './templates.interface.js';
import { CreateTemplateDto } from './dto/create-template.dto.js';
import { Template, TemplateDocument } from './schemas/template.schema.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { TEMPLATE_ERRORS } from './template-error.js';

@Injectable()
export class TemplatesService {
    private readonly logger = new Logger(TemplatesService.name);

    constructor(
        private readonly templatesRepository: TemplatesRepository,
        private readonly cloudinaryService: CloudinaryService,
    ) {}

    async create(
        dto: CreateTemplateDto,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<TemplateDocument> {
        const data: CreateTemplateData = {
            ...dto,
            imageUploadedAt: dto.imageUploadedAt ? new Date(dto.imageUploadedAt) : undefined,
            workspaceId,
            createdBy: userId,
        };

        return this.templatesRepository.create(data);
    }

    async findAll(workspaceId: Types.ObjectId): Promise<TemplateDocument[]> {
        return this.templatesRepository.findAll({ workspaceId });
    }

    async findOne(id: Types.ObjectId, workspaceId: Types.ObjectId): Promise<TemplateDocument> {
        const template = await this.templatesRepository.findById(id, {
            workspaceId,
        });

        if (!template) {
            throw new NotFoundException(TEMPLATE_ERRORS.NOT_FOUND);
        }

        return template;
    }

    async update(
        id: Types.ObjectId,
        workspaceId: Types.ObjectId,
        dto: Partial<CreateTemplateDto>,
    ): Promise<TemplateDocument> {
        const existingTemplate = await this.findOne(id, workspaceId);

        const updateData: UpdateQuery<Template> = {
            $set: {
                ...dto,
                ...(dto.imageUploadedAt ? { imageUploadedAt: new Date(dto.imageUploadedAt) } : {}),
            },
        };

        if (dto.type === 'text') {
            updateData.$unset = {
                imageUrl: 1,
                imageName: 1,
                imagePublicId: 1,
                imageUploadedAt: 1,
            };
        }

        const updatedTemplate = await this.templatesRepository.update(
            id,
            { workspaceId },
            updateData,
        );

        if (!updatedTemplate) {
            throw new NotFoundException(TEMPLATE_ERRORS.NOT_FOUND);
        }

        const oldPublicId = existingTemplate.imagePublicId;
        const newPublicId = updatedTemplate.imagePublicId;

        if (oldPublicId && oldPublicId !== newPublicId) {
            try {
                await this.cloudinaryService.deleteImage(oldPublicId);
            } catch (error) {
                this.logger.warn(`Failed to delete old Cloudinary image: ${String(error)}`);
            }
        }

        return updatedTemplate;
    }

    async delete(id: Types.ObjectId, workspaceId: Types.ObjectId): Promise<TemplateDocument> {
        const existingTemplate = await this.findOne(id, workspaceId);

        const deletedTemplate = await this.templatesRepository.delete(id, {
            workspaceId,
        });

        if (!deletedTemplate) {
            throw new NotFoundException(TEMPLATE_ERRORS.NOT_FOUND);
        }

        if (existingTemplate.imagePublicId) {
            try {
                await this.cloudinaryService.deleteImage(existingTemplate.imagePublicId);
            } catch (error) {
                this.logger.warn(`Failed to delete Cloudinary image: ${String(error)}`);
            }
        }

        return deletedTemplate;
    }
}
