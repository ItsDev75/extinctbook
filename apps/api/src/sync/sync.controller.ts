import { Controller, Post, Body, Get, Query, UseGuards, UsePipes } from '@nestjs/common';
import { SyncService } from './sync.service';
import { ActiveBusinessId, ActiveUserId, RequireRole } from '../common/decorators';
import { syncPushSchema } from '@extinctbook/validation';
import { ZodValidationPipe } from '../common/zod.pipe';
import { RolesGuard } from '../common/roles.guard';
import { AuthGuard } from '../auth/auth.guard';
import { BusinessUserRole } from '@extinctbook/shared-types';

@Controller('sync')
@UseGuards(AuthGuard, RolesGuard)
export class SyncController {
    constructor(private readonly syncService: SyncService) { }

    @Post('push')
    @RequireRole(BusinessUserRole.OWNER, BusinessUserRole.ACCOUNTANT, BusinessUserRole.STAFF)
    push(
        @ActiveBusinessId() businessId: string,
        @ActiveUserId() userId: string,
        @Body(new ZodValidationPipe(syncPushSchema)) body: any
    ) {
        return this.syncService.push(businessId, userId, body);
    }

    @Get('pull')
    @RequireRole(BusinessUserRole.OWNER, BusinessUserRole.ACCOUNTANT, BusinessUserRole.STAFF)
    pull(
        @ActiveBusinessId() businessId: string,
        @Query('last_pulled_at') lastPulledAt: string
    ) {
        return this.syncService.pull(businessId, lastPulledAt);
    }
}
