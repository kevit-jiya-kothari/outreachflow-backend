export interface AuthenticatedRequest {
    user: {
        sub: string;
        email: string;
    };
}

export interface DashboardDateFilter {
    startDate: Date;
    endDate: Date;
}

export interface CampaignsCompletedPerDay {
    date: string;
    count: number;
}

export interface MessagesSentPerDay {
    date: string;
    type: 'text' | 'image';
    count: number;
}

export interface ContactsReachedPerDay {
    date: string;
    count: number;
}
