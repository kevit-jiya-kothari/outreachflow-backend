import { IsArray, IsDateString, IsMongoId, IsNotEmpty, IsString, IsEnum } from 'class-validator';
import { ContactTag } from '../../common/enums/contact-tag.enum.js';

export class CreateCampaignDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsMongoId()
    templateId: string;

    @IsArray()
    @IsEnum(ContactTag, { each: true })
    targetTags: ContactTag[];

    @IsNotEmpty({ message: 'Scheduled date and time are required.' })
    @IsDateString({}, { message: 'Please provide a valid scheduled date and time.' })
    scheduledAt: string;
}
