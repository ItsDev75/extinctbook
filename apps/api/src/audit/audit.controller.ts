import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuditService } from './audit.service';
import { ActiveBusinessId, RequireRole } from '../common/decorators';
import { BusinessUserRole } from '@extinctbook/shared-types';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../common/roles.guard';

@Controller('audit')
@UseGuards(AuthGuard, RolesGuard)
export class AuditController {
    constructor(private readonly auditService: AuditService) { }

    @Get()
    @RequireRole(BusinessUserRole.OWNER, BusinessUserRole.ACCOUNTANT)
    findAll(
        @ActiveBusinessId() businessId: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.auditService.getAuditLogs(
            businessId,
            page ? parseInt(page) : 1,
            limit ? parseInt(limit) : 50,
        );
    }
}
