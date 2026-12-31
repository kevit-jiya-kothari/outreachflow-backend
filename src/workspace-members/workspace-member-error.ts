export const WORKSPACE_MEMBER_ERRORS = {
    INVALID_ADD_MEMBER_ID: 'Invalid workspace or requesting user ID',
    INVALID_WORKSPACE_ID: 'Invalid workspace ID',
    INVALID_WORKSPACE_OR_MEMBER_ID: 'Invalid workspace or member ID',

    ONLY_SUPER_ADMIN_ADD: 'Only Super Admin can add workspace members',
    ONLY_SUPER_ADMIN_UPDATE: 'Only Super Admin can update workspace member roles',
    ONLY_SUPER_ADMIN_REMOVE: 'Only Super Admin can remove workspace members',

    WORKSPACE_NOT_FOUND: 'Workspace not found',
    USER_ALREADY_MEMBER: 'User is already a workspace member',
    MEMBER_NOT_FOUND: 'Workspace member not found',
    NOT_WORKSPACE_MEMBER: 'You are not a member of this workspace',
} as const;
