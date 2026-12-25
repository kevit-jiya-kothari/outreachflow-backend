import { Injectable, ForbiddenException, BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';
import { HomeRepository } from './repositories/home.repository.js';
import { WorkspaceMembersRepository } from '../workspace-members/repositories/workspace-members.repository.js';

@Injectable()
export class HomeService {
    constructor(
        private readonly homeRepository: HomeRepository,
        private readonly workspaceMembersRepository: WorkspaceMembersRepository,
    ) {}

    async getDashboard(
        userId: Types.ObjectId,
        workspaceId: Types.ObjectId,
        startDate?: string,
        endDate?: string,
    ) {
        const membership = await this.workspaceMembersRepository.findOne({
            userId,
            workspaceId,
        });

        if (!membership) {
            throw new ForbiddenException('You do not have access to this workspace.');
        }

        const now = new Date();

        const filterStartDate = startDate
            ? this.parseDate(startDate, 'start')
            : new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);

        const filterEndDate = endDate
            ? this.parseDate(endDate, 'end')
            : new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

        if (
            Number.isNaN(filterStartDate.getTime()) ||
            Number.isNaN(filterEndDate.getTime()) ||
            filterStartDate > filterEndDate
        ) {
            throw new BadRequestException(
                'Invalid date range. The end date cannot be before the start date.',
            );
        }

        const dateFilter = {
            startDate: filterStartDate,
            endDate: filterEndDate,
        };

        const [
            counts,
            completedCampaignsPerDay,
            messagesSentPerDay,
            contactsReachedPerDay,
            recentCampaigns,
            topTags,
        ] = await Promise.all([
            this.homeRepository.getDashboardCounts(workspaceId),
            this.homeRepository.findCompletedCampaignsPerDay(workspaceId, dateFilter),
            this.homeRepository.findMessagesSentPerDay(workspaceId, dateFilter),
            this.homeRepository.findContactsReachedPerDay(workspaceId, dateFilter),
            this.homeRepository.findRecentCampaigns(workspaceId),
            this.homeRepository.findTopTags(workspaceId),
        ]);

        return {
            counts,
            charts: {
                completedCampaignsPerDay,
                messagesSentPerDay,
                contactsReachedPerDay,
            },
            recentCampaigns,
            topTags,
        };
    }

    private parseDate(value: string, boundary: 'start' | 'end'): Date {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            throw new BadRequestException('Invalid date format.');
        }

        const [year, month, day] = value.split('-').map(Number);

        const date =
            boundary === 'start'
                ? new Date(year, month - 1, day, 0, 0, 0, 0)
                : new Date(year, month - 1, day, 23, 59, 59, 999);

        // Reject impossible dates such as 2026-02-30.
        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) {
            throw new BadRequestException('Invalid calendar date.');
        }

        return date;
    }
}
