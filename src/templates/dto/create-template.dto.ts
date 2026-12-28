import { IsEnum, IsNotEmpty, IsString, IsUrl, IsDateString, ValidateIf } from 'class-validator';

export class CreateTemplateDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEnum(['text', 'image'])
    type: 'text' | 'image';

    @IsString()
    @IsNotEmpty()
    content: string;

    @ValidateIf((dto: CreateTemplateDto) => dto.type === 'image')
    @IsString()
    @IsNotEmpty()
    @IsUrl()
    imageUrl?: string;

    @ValidateIf((dto: CreateTemplateDto) => dto.type === 'image')
    @IsString()
    @IsNotEmpty()
    imageName?: string;

    @ValidateIf((dto: CreateTemplateDto) => dto.type === 'image')
    @IsString()
    @IsNotEmpty()
    imagePublicId?: string;

    @ValidateIf((dto: CreateTemplateDto) => dto.type === 'image')
    @IsDateString()
    imageUploadedAt?: string;
}
