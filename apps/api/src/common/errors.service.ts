import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Injectable()
export class ErrorsService {
    constructor(private prisma: PrismaService) { }

    async logError(data: {
        statusCode?: number;
        path?: string;
        method?: string;
        message: string;
        stack?: string;
        requestBody?: any;
        userId?: string;
        businessId?: string;
    }) {
        try {
            return await this.prisma.errorLog.create({
                data: {
                    status_code: data.statusCode,
                    path: data.path,
                    method: data.method,
                    message: data.message,
                    stack: data.stack,
                    request_body: data.requestBody ?? {},
                    user_id: data.userId,
                    business_id: data.businessId,
                },
            });
        } catch (err) {
            // If logging to DB fails, fallback to console at least
            console.error('CRITICAL: Failed to log error to database:', err);
        }
    }

    async findAll(
        limit: number = 50,
        offset: number = 0,
        filters?: {
            startDate?: Date;
            endDate?: Date;
        }
    ) {
        const where: any = {};

        if (filters?.startDate) {
            where.created_at = { ...where.created_at, gte: filters.startDate };
        }
        if (filters?.endDate) {
            where.created_at = { ...where.created_at, lte: filters.endDate };
        }

        return this.prisma.errorLog.findMany({
            where,
            take: limit,
            skip: offset,
            orderBy: {
                created_at: 'desc',
            },
        });
    }
}
