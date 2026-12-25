import { IsMongoId, IsNotEmpty } from 'class-validator';

export class CreateCampaignMessageDto {
    @IsMongoId()
    @IsNotEmpty()
    campaignId: string;

    @IsMongoId()
    @IsNotEmpty()
    contactId: string;
}
