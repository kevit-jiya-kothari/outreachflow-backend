export const AUTH_ERRORS = {
    INVALID_CREDENTIALS: 'Invalid email or password',
    ACCOUNT_NOT_ACTIVATED: 'Please activate your account before logging in.',
    INVALID_ACTIVATION_LINK: 'Invalid or already used activation link',
    ACTIVATION_LINK_EXPIRED: 'Activation link has expired',
    ACCOUNT_ALREADY_ACTIVATED: 'Account is already activated',
    ACCOUNT_ACTIVATION_FAILED: 'Unable to activate account',
    INVALID_PASSWORD_RESET_LINK: 'Invalid or expired password reset link.',
} as const;
