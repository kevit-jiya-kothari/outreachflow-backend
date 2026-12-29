import { IsEnum } from 'class-validator';
import { WorkspaceMemberRole } from '../../common/enums/workspace-member-role.enum.js';

export class UpdateWorkspaceMemberDto {
    @IsEnum(WorkspaceMemberRole)
    role: WorkspaceMemberRole;
}
