import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { AuditService } from '../audit/audit.service';
import { syncPushSchema } from '@extinctbook/validation';
import { z } from 'zod';
import { AuditAction, PartyType } from '@extinctbook/shared-types';
import { Prisma } from '@prisma/client';

type SyncPushDto = z.infer<typeof syncPushSchema>;

@Injectable()
export class SyncService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService
    ) { }

    async push(businessId: string, userId: string, data: SyncPushDto) {
        return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
            // 1. Process Parties
            if (data.changes.parties) {
                for (const item of data.changes.parties.created) {
                    await this.createParty(tx, businessId, userId, item);
                }
                for (const item of data.changes.parties.updated) {
                    await this.updateParty(tx, businessId, userId, item);
                }
                for (const id of data.changes.parties.deleted) {
                    await this.deleteParty(tx, businessId, userId, id);
                }
            }

            // 2. Process Ledger Entries
            if (data.changes.ledger_entries) {
                for (const item of data.changes.ledger_entries.created) {
                    await this.createLedgerEntry(tx, businessId, userId, item);
                }

                for (const id of data.changes.ledger_entries.deleted) {
                    await this.deleteLedgerEntry(tx, businessId, userId, id);
                }
            }

            // 3. Update Sync Log
            await tx.syncLog.create({
                data: {
                    business_id: businessId,
                    user_id: userId,
                    last_pulled_at: new Date(),
                }
            });

            return { success: true };
        });
    }

    private async createParty(tx: Prisma.TransactionClient, businessId: string, userId: string, item: any) {
        const party = await tx.party.create({
            data: {
                id: item.id,
                business_id: businessId,
                name: item.name,
                phone: item.phone,
                type: item.type,
                opening_balance: item.opening_balance,
                opening_balance_type: item.opening_balance_type,
                notes: item.notes,
                created_at: new Date(item.created_at || Date.now()),
                updated_at: new Date(item.updated_at || Date.now()),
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
    }

    private async updateParty(tx: Prisma.TransactionClient, businessId: string, userId: string, item: any) {
        const { id, ...data } = item;
        const current = await tx.party.findUnique({ where: { id } });
        if (!current) return;

        const updated = await tx.party.update({
            where: { id: id },
            data: {
                name: data.name,
                phone: data.phone,
                type: data.type,
                notes: data.notes,
                updated_at: new Date()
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
    }

    private async deleteParty(tx: Prisma.TransactionClient, businessId: string, userId: string, id: string) {
        const current = await tx.party.findUnique({ where: { id } });
        if (!current) return;

        await tx.party.update({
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
    }

    private async createLedgerEntry(tx: Prisma.TransactionClient, businessId: string, userId: string, item: any) {
        const entry = await tx.ledgerEntry.create({
            data: {
                id: item.id,
                business_id: businessId,
                party_id: item.party_id,
                entry_type: item.entry_type,
                amount: item.amount,
                entry_date: new Date(item.entry_date),
                note: item.note,
                attachment_url: item.attachment_url,
                created_by: userId,
                created_at: new Date(item.created_at || Date.now()),
            }
        });

        await this.auditService.createAuditLog(tx, {
            businessId,
            entityType: 'LedgerEntry',
            entityId: entry.id,
            action: AuditAction.CREATE,
            newData: JSON.parse(JSON.stringify(entry)),
            performedBy: userId
        });
    }

    private async deleteLedgerEntry(tx: Prisma.TransactionClient, businessId: string, userId: string, id: string) {
        const current = await tx.ledgerEntry.findUnique({ where: { id } });
        if (!current) return;

        await tx.ledgerEntry.update({
            where: { id },
            data: { deleted_at: new Date() }
        });

        await this.auditService.createAuditLog(tx, {
            businessId,
            entityType: 'LedgerEntry',
            entityId: id,
            action: AuditAction.DELETE,
            oldData: JSON.parse(JSON.stringify(current)),
            performedBy: userId
        });
    }


    async pull(businessId: string, lastPulledAt: string) {
        const date = new Date(lastPulledAt);
        const parties = await this.prisma.party.findMany({
            where: {
                business_id: businessId,
                updated_at: { gt: date }
            }
        });

        const ledgerEntries = await this.prisma.ledgerEntry.findMany({
            where: {
                business_id: businessId,
                updated_at: { gt: date }
            }
        });

        // Helper to categorize
        const categorize = (items: any[]) => ({
            created: items.filter(x => x.created_at > date && !x.deleted_at),
            updated: items.filter(x => x.updated_at > date && x.created_at <= date && !x.deleted_at),
            deleted: items.filter(x => x.deleted_at && x.deleted_at > date).map(x => x.id),
        });

        return {
            changes: {
                parties: categorize(parties),
                ledger_entries: categorize(ledgerEntries),
            },
            timestamp: new Date().toISOString()
        };
    }
}
