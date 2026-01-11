import { Controller, Get, Query, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ErrorsService } from './errors.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('errors')
@UseGuards(AuthGuard)
export class ErrorsController {
    constructor(private readonly errorsService: ErrorsService) { }

    @Get()
    async findAll(
        @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
        @Query('offset', new ParseIntPipe({ optional: true })) offset?: number,
        @Query('from') from?: string,
        @Query('to') to?: string,
        @Query('days', new ParseIntPipe({ optional: true })) days?: number,
        @Query('hours', new ParseIntPipe({ optional: true })) hours?: number,
        @Query('minutes', new ParseIntPipe({ optional: true })) minutes?: number,
    ) {
        let startDate: Date | undefined;
        let endDate: Date | undefined;

        if (from) startDate = new Date(from);
        if (to) endDate = new Date(to);

        // Relative time calculation (prioritize if explicit 'from' is missing)
        if (!startDate) {
            const now = new Date();
            if (days) {
                startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
            } else if (hours) {
                startDate = new Date(now.getTime() - hours * 60 * 60 * 1000);
            } else if (minutes) {
                startDate = new Date(now.getTime() - minutes * 60 * 1000);
            }
        }

        return this.errorsService.findAll(limit || 50, offset || 0, {
            startDate,
            endDate
        });
    }
}
