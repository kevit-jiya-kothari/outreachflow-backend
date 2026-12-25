import { IsDateString, IsMongoId, IsOptional } from 'class-validator';

export class DashboardQueryDto {
    @IsMongoId()
    workspaceId: string;

    @IsOptional()
    @IsDateString()
    startDate?: string;

    @IsOptional()
    @IsDateString()
    endDate?: string;
}
