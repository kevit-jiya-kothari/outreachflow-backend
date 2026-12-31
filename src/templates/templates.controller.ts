import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    Query,
    Req,
    UseGuards,
    UseInterceptors,
    UploadedFile,
    ParseFilePipe,
    MaxFileSizeValidator,
    FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Types } from 'mongoose';
import { TemplatesService } from './templates.service.js';
import { CreateTemplateDto } from './dto/create-template.dto.js';
import { TemplateDocument } from './schemas/template.schema.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';
import type {
    AuthenticatedRequest,
    ImageUploadResponse,
    MulterFile,
} from './templates.interface.js';

@Controller('templates')
@UseGuards(JwtAuthGuard)
export class TemplatesController {
    constructor(
        private readonly templatesService: TemplatesService,
        private readonly cloudinaryService: CloudinaryService,
    ) {}

    @Post('upload-image')
    @UseInterceptors(
        FileInterceptor('image', {
            limits: {
                fileSize: 5 * 1024 * 1024,
            },
            fileFilter: (_request, file, callback) => {
                const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

                if (!allowedMimeTypes.includes(file.mimetype)) {
                    callback(
                        new BadRequestException(
                            'Only JPG, JPEG, PNG and WEBP images are supported.',
                        ),
                        false,
                    );
                    return;
                }

                callback(null, true);
            },
        }),
    )
    async uploadImage(
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({
                        maxSize: 5 * 1024 * 1024,
                    }),
                    new FileTypeValidator({
                        fileType: /^image\/(jpeg|png|webp)$/,
                    }),
                ],
            }),
        )
        file: MulterFile,
    ): Promise<ImageUploadResponse> {
        const result = await this.cloudinaryService.uploadImage(file);

        return {
            imageUrl: result.secure_url,
            imageName: file.originalname,
            imagePublicId: result.public_id,
            imageUploadedAt: result.created_at,
        };
    }

    @Post()
    async create(
        @Body() dto: CreateTemplateDto,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<TemplateDocument> {
        return this.templatesService.create(
            dto,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }

    @Get()
    async findAll(
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
    ): Promise<TemplateDocument[]> {
        return this.templatesService.findAll(workspaceId);
    }

    @Get(':id')
    async findOne(
        @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
    ): Promise<TemplateDocument> {
        return this.templatesService.findOne(id, workspaceId);
    }

    @Put(':id')
    async update(
        @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Body() dto: CreateTemplateDto,
    ): Promise<TemplateDocument> {
        return this.templatesService.update(id, workspaceId, dto);
    }

    @Delete(':id')
    async delete(
        @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
    ): Promise<TemplateDocument> {
        return this.templatesService.delete(id, workspaceId);
    }
}
