import { Controller, Post, Body, Get, Param, Delete, UseGuards, UsePipes } from '@nestjs/common';
import { LedgerService } from './ledger.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { ActiveBusinessId, ActiveUserId, RequireRole } from '../common/decorators';
import { BusinessUserRole } from '@extinctbook/shared-types';
import { ZodValidationPipe } from '../common/zod.pipe';
import { createLedgerEntrySchema } from '@extinctbook/validation';

@Controller('ledger')
@UseGuards(AuthGuard, RolesGuard)
export class LedgerController {
    constructor(private readonly ledgerService: LedgerService) { }

    @Post()
    @RequireRole(BusinessUserRole.OWNER, BusinessUserRole.ACCOUNTANT)
    create(
        @ActiveBusinessId() businessId: string,
        @ActiveUserId() userId: string,
        @Body(new ZodValidationPipe(createLedgerEntrySchema)) body: any
    ) {
        return this.ledgerService.createEntry({
            businessId,
            partyId: body.party_id,
            entryType: body.entry_type,
            amount: body.amount,
            note: body.note,
            createdBy: userId,
        });
    }

    @Get()
    @RequireRole(BusinessUserRole.OWNER, BusinessUserRole.ACCOUNTANT, BusinessUserRole.STAFF)
    findAll(@ActiveBusinessId() businessId: string) {
        return this.ledgerService.getBusinessLedger(businessId);
    }

    @Get('party/:id')
    @RequireRole(BusinessUserRole.OWNER, BusinessUserRole.ACCOUNTANT, BusinessUserRole.STAFF)
    findPartyLedger(
        @ActiveBusinessId() businessId: string,
        @Param('id') id: string
    ) {
        return this.ledgerService.getPartyLedger(businessId, id);
    }

    @Get('party/:id/balance')
    @RequireRole(BusinessUserRole.OWNER, BusinessUserRole.ACCOUNTANT, BusinessUserRole.STAFF)
    getPartyBalance(
        @ActiveBusinessId() businessId: string,
        @Param('id') id: string
    ) {
        return this.ledgerService.getPartyBalance(businessId, id);
    }

    @Delete(':id')
    @RequireRole(BusinessUserRole.OWNER, BusinessUserRole.ACCOUNTANT)
    remove(
        @ActiveBusinessId() businessId: string,
        @ActiveUserId() userId: string,
        @Param('id') id: string
    ) {
        return this.ledgerService.softDeleteEntry(id, userId, businessId);
    }
}
