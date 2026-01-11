import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { AuditAction } from '@extinctbook/shared-types';
import { Prisma } from '@prisma/client';

@Injectable()
export class AuditService {
    constructor(private prisma: PrismaService) { }

    // Method to be used within a transaction
    async createAuditLog(
        tx: Prisma.TransactionClient,
        data: {
            businessId: string;
            entityType: string;
            entityId: string;
            action: AuditAction;
            oldData?: any;
            newData?: any;
            performedBy?: string;
        }
    ) {
        return tx.auditLog.create({
            data: {
                business_id: data.businessId,
                entity_type: data.entityType,
                entity_id: data.entityId,
                action: data.action,
                old_data: data.oldData ?? Prisma.JsonNull,
                new_data: data.newData ?? Prisma.JsonNull,
                performed_by: data.performedBy,
            },
        });
    }

    async getAuditLogs(businessId: string, page = 1, limit = 50) {
        const skip = (page - 1) * limit;
        return this.prisma.auditLog.findMany({
            where: { business_id: businessId },
            orderBy: { performed_at: 'desc' },
            take: limit,
            skip,
            include: { actor: { select: { full_name: true, email: true } } }
        });
    }
}
