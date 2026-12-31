export const CAMPAIGN_MESSAGE_ERRORS = {
    NOT_FOUND: 'Campaign message not found',
    ONLY_DRAFT_CAMPAIGN: 'Messages can only be generated for draft campaigns.',
    CAMPAIGN_ALREADY_COMPLETED: 'This campaign has already been completed.',
    CAMPAIGN_ALREADY_RUNNING: 'This campaign is already running.',
    NO_PENDING_MESSAGES: 'No pending messages available to send.',
    EMAIL_SEND_FAILED: 'Unable to send campaign email.',
} as const;
