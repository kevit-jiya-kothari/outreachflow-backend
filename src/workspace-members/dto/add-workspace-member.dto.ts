import { IsEmail, IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { WorkspaceMemberRole } from '../../common/enums/workspace-member-role.enum.js';

export class AddWorkspaceMemberDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    name: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsEnum(WorkspaceMemberRole)
    role: WorkspaceMemberRole = WorkspaceMemberRole.VIEWER;
}
