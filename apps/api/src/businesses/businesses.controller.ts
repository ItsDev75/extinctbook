import { Controller, Get, Post, Body, UseGuards, UsePipes } from '@nestjs/common';
import { BusinessesService } from './businesses.service';
import { ActiveUserId } from '../common/decorators';
import { createBusinessSchema } from '@extinctbook/validation';
import { ZodValidationPipe } from '../common/zod.pipe';
import { AuthGuard } from '../auth/auth.guard';

@Controller('businesses')
@UseGuards(AuthGuard)
export class BusinessesController {
    constructor(private readonly businessesService: BusinessesService) { }

    @Post()
    create(
        @ActiveUserId() userId: string,
        @Body(new ZodValidationPipe(createBusinessSchema)) data: any
    ) {
        return this.businessesService.createBusiness(userId, data);
    }

    @Get()
    findAll(@ActiveUserId() userId: string) {
        return this.businessesService.getUserBusinesses(userId);
    }
}
