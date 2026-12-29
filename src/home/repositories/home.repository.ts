import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Contact, ContactDocument } from '../../contacts/schemas/contact.schema.js';
import { Campaign, CampaignDocument } from '../../campaigns/schemas/campaign.schema.js';
import {
    CampaignMessage,
    CampaignMessageDocument,
} from '../../campaign-messages/schemas/campaign-message.schema.js';
import { CampaignStatus } from '../../common/enums/campaign-status.enum.js';
import { CampaignMessageStatus } from '../../common/enums/campaign-message-status.enum.js';

interface DashboardDateFilter {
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

@Injectable()
export class HomeRepository {
    constructor(
        @InjectModel(Contact.name)
        private readonly contactModel: Model<ContactDocument>,

        @InjectModel(Campaign.name)
        private readonly campaignModel: Model<CampaignDocument>,

        @InjectModel(CampaignMessage.name)
        private readonly campaignMessageModel: Model<CampaignMessageDocument>,
    ) {}

    async getDashboardCounts(workspaceId: Types.ObjectId): Promise<{
        totalCampaigns: number;
        completedCampaigns: number;
        messagesSent: number;
        totalContacts: number;
    }> {
        const [totalCampaigns, completedCampaigns, messagesSent, totalContacts] = await Promise.all(
            [
                this.campaignModel.countDocuments({ workspaceId }).exec(),
                this.campaignModel
                    .countDocuments({
                        workspaceId,
                        status: CampaignStatus.COMPLETED,
                    })
                    .exec(),
                this.campaignMessageModel
                    .countDocuments({
                        workspaceId,
                        status: CampaignMessageStatus.SENT,
                    })
                    .exec(),
                this.contactModel.countDocuments({ workspaceId }).exec(),
            ],
        );

        return {
            totalCampaigns,
            completedCampaigns,
            messagesSent,
            totalContacts,
        };
    }

    async findCompletedCampaignsPerDay(
        workspaceId: Types.ObjectId,
        dateFilter: DashboardDateFilter,
    ): Promise<CampaignsCompletedPerDay[]> {
        return this.campaignModel
            .aggregate<CampaignsCompletedPerDay>([
                {
                    $match: {
                        workspaceId,
                        status: 'completed',
                    },
                },
                {
                    $addFields: {
                        effectiveCompletedAt: {
                            $ifNull: ['$completedAt', '$updatedAt'],
                        },
                    },
                },
                {
                    $match: {
                        effectiveCompletedAt: {
                            $gte: dateFilter.startDate,
                            $lte: dateFilter.endDate,
                        },
                    },
                },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: '%Y-%m-%d',
                                date: '$effectiveCompletedAt',
                                timezone: 'Asia/Kolkata',
                            },
                        },
                        count: { $sum: 1 },
                    },
                },
                {
                    $project: {
                        _id: 0,
                        date: '$_id',
                        count: 1,
                    },
                },
                { $sort: { date: 1 } },
            ])
            .exec();
    }

    async findMessagesSentPerDay(
        workspaceId: Types.ObjectId,
        dateFilter: DashboardDateFilter,
    ): Promise<MessagesSentPerDay[]> {
        return this.campaignMessageModel
            .aggregate<MessagesSentPerDay>([
                {
                    $match: {
                        workspaceId,
                        status: 'sent',
                        sentAt: {
                            $gte: dateFilter.startDate,
                            $lte: dateFilter.endDate,
                        },
                    },
                },
                {
                    $lookup: {
                        from: 'campaigns',
                        localField: 'campaignId',
                        foreignField: '_id',
                        as: 'campaign',
                    },
                },
                { $unwind: '$campaign' },
                {
                    $lookup: {
                        from: 'templates',
                        localField: 'campaign.templateId',
                        foreignField: '_id',
                        as: 'template',
                    },
                },
                { $unwind: '$template' },
                {
                    $group: {
                        _id: {
                            date: {
                                $dateToString: {
                                    format: '%Y-%m-%d',
                                    date: '$sentAt',
                                    timezone: 'Asia/Kolkata',
                                },
                            },
                            type: '$template.type',
                        },
                        count: { $sum: 1 },
                    },
                },
                {
                    $project: {
                        _id: 0,
                        date: '$_id.date',
                        type: '$_id.type',
                        count: 1,
                    },
                },
                { $sort: { date: 1 } },
            ])
            .exec();
    }

    async findContactsReachedPerDay(
        workspaceId: Types.ObjectId,
        dateFilter: DashboardDateFilter,
    ): Promise<ContactsReachedPerDay[]> {
        return this.campaignMessageModel
            .aggregate<ContactsReachedPerDay>([
                {
                    $match: {
                        workspaceId,
                        status: 'sent',
                        sentAt: {
                            $gte: dateFilter.startDate,
                            $lte: dateFilter.endDate,
                        },
                    },
                },
                {
                    $group: {
                        _id: {
                            date: {
                                $dateToString: {
                                    format: '%Y-%m-%d',
                                    date: '$sentAt',
                                    timezone: 'Asia/Kolkata',
                                },
                            },
                            contactId: '$contactId',
                        },
                    },
                },
                {
                    $group: {
                        _id: '$_id.date',
                        count: { $sum: 1 },
                    },
                },
                {
                    $project: {
                        _id: 0,
                        date: '$_id',
                        count: 1,
                    },
                },
                { $sort: { date: 1 } },
            ])
            .exec();
    }

    async findRecentCampaigns(workspaceId: Types.ObjectId): Promise<CampaignDocument[]> {
        return this.campaignModel.find({ workspaceId }).sort({ createdAt: -1 }).limit(5).exec();
    }

    async findTopTags(workspaceId: Types.ObjectId): Promise<{ tag: string; count: number }[]> {
        return this.contactModel
            .aggregate<{ tag: string; count: number }>([
                { $match: { workspaceId } },
                { $unwind: '$tags' },
                {
                    $group: {
                        _id: '$tags',
                        count: { $sum: 1 },
                    },
                },
                { $sort: { count: -1 } },
                { $limit: 5 },
                {
                    $project: {
                        _id: 0,
                        tag: '$_id',
                        count: 1,
                    },
                },
            ])
            .exec();
    }
}
