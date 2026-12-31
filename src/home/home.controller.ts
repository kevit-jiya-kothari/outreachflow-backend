import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { Types } from 'mongoose';
import { HomeService } from './home.service.js';
import { DashboardQueryDto } from './dto/dashboard-query.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';
import type { AuthenticatedRequest } from './home.interface.js';
import { HOME_ERRORS } from './home-error.js';

@Controller('home')
@UseGuards(JwtAuthGuard)
export class HomeController {
    constructor(private readonly homeService: HomeService) {}

    @Get('dashboard')
    async getDashboard(@Query() query: DashboardQueryDto, @Req() request: AuthenticatedRequest) {
        const workspaceId: Types.ObjectId = new ParseObjectIdPipe(
            HOME_ERRORS.INVALID_WORKSPACE_ID,
        ).transform(query.workspaceId);

        const userId: Types.ObjectId = new ParseObjectIdPipe().transform(request.user.sub);

        return this.homeService.getDashboard(userId, workspaceId, query.startDate, query.endDate);
    }
}
