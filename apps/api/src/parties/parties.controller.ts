import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, UsePipes } from '@nestjs/common';
import { PartiesService } from './parties.service';
import { ActiveBusinessId, ActiveUserId, RequireRole } from '../common/decorators';
import { createPartySchema } from '@extinctbook/validation';
import { ZodValidationPipe } from '../common/zod.pipe';
import { RolesGuard } from '../common/roles.guard';
import { AuthGuard } from '../auth/auth.guard';
import { BusinessUserRole } from '@extinctbook/shared-types';

@Controller('parties')
@UseGuards(AuthGuard, RolesGuard)
export class PartiesController {
    constructor(private readonly partiesService: PartiesService) { }

    @Post()
    @RequireRole(BusinessUserRole.OWNER, BusinessUserRole.ACCOUNTANT)
    create(
        @ActiveBusinessId() businessId: string,
        @ActiveUserId() userId: string,
        @Body(new ZodValidationPipe(createPartySchema)) createPartyDto: any
    ) {
        return this.partiesService.create(businessId, userId, createPartyDto);
    }

    @Get()
    @RequireRole(BusinessUserRole.OWNER, BusinessUserRole.ACCOUNTANT, BusinessUserRole.STAFF)
    findAll(@ActiveBusinessId() businessId: string) {
        return this.partiesService.findAll(businessId);
    }

    @Get(':id')
    @RequireRole(BusinessUserRole.OWNER, BusinessUserRole.ACCOUNTANT, BusinessUserRole.STAFF)
    findOne(@ActiveBusinessId() businessId: string, @Param('id') id: string) {
        return this.partiesService.findOne(businessId, id);
    }

    @Patch(':id')
    @RequireRole(BusinessUserRole.OWNER, BusinessUserRole.ACCOUNTANT)
    update(
        @ActiveBusinessId() businessId: string,
        @ActiveUserId() userId: string,
        @Param('id') id: string,
        @Body(new ZodValidationPipe(createPartySchema)) updatePartyDto: any // Using create schema for now as it's partial-compatible
    ) {
        return this.partiesService.update(businessId, userId, id, updatePartyDto);
    }

    @Delete(':id')
    @RequireRole(BusinessUserRole.OWNER, BusinessUserRole.ACCOUNTANT)
    remove(
        @ActiveBusinessId() businessId: string,
        @ActiveUserId() userId: string,
        @Param('id') id: string
    ) {
        return this.partiesService.remove(businessId, userId, id);
    }
}
