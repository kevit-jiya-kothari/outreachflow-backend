import { IsArray, IsDateString, IsMongoId, IsNotEmpty, IsString, IsEnum } from 'class-validator';

export class CreateCampaignDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsMongoId()
    templateId: string;

    @IsArray()
    @IsEnum(['lead', 'premium', 'VIP'], { each: true })
    targetTags: ('lead' | 'premium' | 'VIP')[];

    @IsNotEmpty({ message: 'Scheduled date and time are required.' })
    @IsDateString({}, { message: 'Please provide a valid scheduled date and time.' })
    scheduledAt: string;
}
