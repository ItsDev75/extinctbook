import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { BusinessUserRole, AuditAction } from '@extinctbook/shared-types';
import { AuditService } from '../audit/audit.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class BusinessesService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService
    ) { }

    async createBusiness(ownerId: string, data: { name: string; currency?: string; timezone?: string }) {
        return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
            // 1. Create Business
            const business = await tx.business.create({
                data: {
                    name: data.name,
                    currency: data.currency,
                    timezone: data.timezone,
                    owner_id: ownerId,
                },
            });

            // 2. Add Owner as Business User with OWNER role
            await tx.businessUser.create({
                data: {
                    business_id: business.id,
                    user_id: ownerId,
                    role: BusinessUserRole.OWNER,
                },
            });

            // 3. Audit Log
            await this.auditService.createAuditLog(tx, {
                businessId: business.id,
                entityType: 'Business',
                entityId: business.id,
                action: AuditAction.CREATE,
                newData: JSON.parse(JSON.stringify(business)),
                performedBy: ownerId,
            });

            return business;
        });
    }

    async getUserBusinesses(userId: string) {
        return this.prisma.business.findMany({
            where: {
                business_users: {
                    some: {
                        user_id: userId,
                        deleted_at: null,
                    },
                },
                deleted_at: null,
            },
            include: {
                business_users: true,
            },
        });
    }
}
