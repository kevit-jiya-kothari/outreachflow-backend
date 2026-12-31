export const WORKSPACE_ERRORS = {
    ALREADY_EXISTS: 'Workspace already exists',
    NAME_ALREADY_EXISTS: 'Workspace name already exists',
    NOT_FOUND: 'Workspace not found',
    USER_NOT_FOUND: 'User not found',
    NOT_AUTHORIZED: 'You are not authorized to manage this workspace',
    INVALID_ID: 'Invalid workspace ID',
    CANNOT_DELETE_WITH_RECORDS:
        'Cannot delete this workspace because it contains members, contacts, or templates. Remove the associated records first.',
} as const;
