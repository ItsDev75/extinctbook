import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { AuditService } from '../audit/audit.service';
import { createPartySchema } from '@extinctbook/validation';
import { z } from 'zod';
import { AuditAction } from '@extinctbook/shared-types';
import { Prisma } from '@prisma/client';

type CreatePartyDto = z.infer<typeof createPartySchema>;

@Injectable()
export class PartiesService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService
    ) { }

    async create(businessId: string, userId: string, data: CreatePartyDto) {
        return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
            const party = await tx.party.create({
                data: {
                    business_id: businessId,
                    name: data.name,
                    phone: data.phone,
                    type: data.type,
                    opening_balance: data.opening_balance,
                    opening_balance_type: data.opening_balance_type,
                    notes: data.notes
                }
            });

            await this.auditService.createAuditLog(tx, {
                businessId,
                entityType: 'Party',
                entityId: party.id,
                action: AuditAction.CREATE,
                newData: JSON.parse(JSON.stringify(party)),
                performedBy: userId
            });

            return party;
        });
    }

    async findAll(businessId: string) {
        return this.prisma.party.findMany({
            where: {
                business_id: businessId,
                deleted_at: null
            },
            orderBy: { updated_at: 'desc' }
        });
    }

    async findOne(businessId: string, id: string) {
        const party = await this.prisma.party.findFirst({
            where: {
                id,
                business_id: businessId,
                deleted_at: null
            }
        });
        if (!party) throw new NotFoundException('Party not found');
        return party;
    }

    async update(businessId: string, userId: string, id: string, data: Partial<CreatePartyDto>) {
        return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
            const current = await tx.party.findFirst({
                where: { id, business_id: businessId, deleted_at: null }
            });
            if (!current) throw new NotFoundException('Party not found');

            const updated = await tx.party.update({
                where: { id },
                data: {
                    name: data.name,
                    phone: data.phone,
                    type: data.type,
                    opening_balance: data.opening_balance,
                    opening_balance_type: data.opening_balance_type,
                    notes: data.notes
                }
            });

            await this.auditService.createAuditLog(tx, {
                businessId,
                entityType: 'Party',
                entityId: id,
                action: AuditAction.UPDATE,
                oldData: JSON.parse(JSON.stringify(current)),
                newData: JSON.parse(JSON.stringify(updated)),
                performedBy: userId
            });

            return updated;
        });
    }

    async remove(businessId: string, userId: string, id: string) {
        return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
            const current = await tx.party.findFirst({
                where: { id, business_id: businessId, deleted_at: null }
            });
            if (!current) throw new NotFoundException('Party not found');

            const updated = await tx.party.update({
                where: { id },
                data: { deleted_at: new Date() }
            });

            await this.auditService.createAuditLog(tx, {
                businessId,
                entityType: 'Party',
                entityId: id,
                action: AuditAction.DELETE,
                oldData: JSON.parse(JSON.stringify(current)),
                performedBy: userId
            });

            return updated;
        });
    }
}
