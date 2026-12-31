import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppService } from './app.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { WorkspacesModule } from './workspaces/workspaces.module.js';
import { WorkspaceMembersModule } from './workspace-members/workspace-members.module.js';
import { ContactsModule } from './contacts/contacts.module.js';
import { TemplatesModule } from './templates/templates.module.js';
import { CampaignsModule } from './campaigns/campaigns.module.js';
import { CampaignMessagesModule } from './campaign-messages/campaign-messages.module.js';
import { HomeModule } from './home/home.module.js';
import { CloudinaryModule } from './cloudinary/cloudinary.module.js';
import { SharedJwtModule } from './common/jwt/jwt.module.js';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),

        ThrottlerModule.forRoot([
            {
                ttl: 60000,
                limit: 100,
            },
        ]),

        MongooseModule.forRootAsync({
            imports: [ConfigModule, CloudinaryModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                uri: configService.get<string>('MONGODB_URI'),
            }),
        }),

        AuthModule,
        UsersModule,
        WorkspacesModule,
        WorkspaceMembersModule,
        ContactsModule,
        TemplatesModule,
        CampaignsModule,
        CampaignMessagesModule,
        HomeModule,
        SharedJwtModule,
    ],
    controllers: [AppController],
    providers: [
        AppService,
        {
            provide: APP_GUARD,
            useClass: ThrottlerGuard,
        },
    ],
})
export class AppModule {}
