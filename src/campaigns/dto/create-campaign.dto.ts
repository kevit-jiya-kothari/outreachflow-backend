import {
    IsArray,
    IsDateString,
    IsMongoId,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsEnum,
} from 'class-validator';

export class CreateCampaignDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsMongoId()
    templateId: string;

    @IsArray()
    @IsEnum(['lead', 'premium', 'VIP'], { each: true })
    targetTags: ('lead' | 'premium' | 'VIP')[];

    @IsOptional()
    @IsDateString()
    scheduledAt?: string;
}
