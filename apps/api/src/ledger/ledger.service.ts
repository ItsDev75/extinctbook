import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { AuditService } from '../audit/audit.service';
import { EntryType, AuditAction } from '@extinctbook/shared-types';
import { Prisma } from '@prisma/client';

@Injectable()
export class LedgerService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService
    ) { }

    async createEntry(data: {
        businessId: string;
        partyId: string;
        entryType: EntryType;
        amount: number;
        note?: string;
        createdBy: string;
    }) {
        if (data.amount <= 0) {
            throw new BadRequestException('Amount must be positive');
        }

        // ACID Transaction: Create Entry + Audit Log
        return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
            // 1. Create Ledger Entry
            const entry = await tx.ledgerEntry.create({
                data: {
                    business_id: data.businessId,
                    party_id: data.partyId,
                    entry_type: data.entryType,
                    amount: data.amount,
                    entry_date: new Date(),
                    note: data.note,
                    created_by: data.createdBy,
                },
            });

            // 2. Create Audit Log
            await this.auditService.createAuditLog(tx, {
                businessId: data.businessId,
                entityType: 'LedgerEntry',
                entityId: entry.id,
                action: AuditAction.CREATE,
                newData: JSON.parse(JSON.stringify(entry)),
                performedBy: data.createdBy,
            });

            return entry;
        });
    }

    async softDeleteEntry(id: string, userId: string, businessId: string) {
        return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
            const entry = await tx.ledgerEntry.findUnique({
                where: { id },
            });

            if (!entry || entry.business_id !== businessId) {
                throw new NotFoundException('Entry not found');
            }

            if (entry.deleted_at) {
                throw new BadRequestException('Entry already deleted');
            }

            // 1. Soft Delete
            const deletedEntry = await tx.ledgerEntry.update({
                where: { id },
                data: { deleted_at: new Date() },
            });

            // 2. Audit Log
            await this.auditService.createAuditLog(tx, {
                businessId: businessId,
                entityType: 'LedgerEntry',
                entityId: id,
                action: AuditAction.DELETE,
                oldData: JSON.parse(JSON.stringify(entry)),
                performedBy: userId,
            });

            return deletedEntry;
        });
    }

    async getBusinessLedger(businessId: string) {
        return this.prisma.ledgerEntry.findMany({
            where: {
                business_id: businessId,
                deleted_at: null,
            },
            orderBy: {
                entry_date: 'desc',
            },
        });
    }

    async getPartyLedger(businessId: string, partyId: string) {
        return this.prisma.ledgerEntry.findMany({
            where: {
                business_id: businessId,
                party_id: partyId,
                deleted_at: null,
            },
            orderBy: {
                entry_date: 'desc',
            },
        });
    }

    async getPartyBalance(businessId: string, partyId: string) {
        const party = await this.prisma.party.findUnique({
            where: { id: partyId },
        });

        if (!party || party.business_id !== businessId) {
            throw new NotFoundException('Party not found');
        }

        const entries = await this.prisma.ledgerEntry.findMany({
            where: {
                business_id: businessId,
                party_id: partyId,
                deleted_at: null,
            },
            select: {
                amount: true,
                entry_type: true,
            },
        });

        // Compute balance: opening balance + sum(credits) - sum(debits)
        // Note: Decimals in Prisma need to be converted to number or handled carefully
        let balance = Number(party.opening_balance);

        // Perspective: If I gave money (Credit), they owe me more. If I got money (Debit), they owe me less.
        // Assuming Khatabook style: Credit = You Gave, Debit = You Got.
        // Balance > 0 means they owe you. Balance < 0 means you owe them.
        for (const entry of entries) {
            if (entry.entry_type === 'credit') {
                balance += Number(entry.amount);
            } else {
                balance -= Number(entry.amount);
            }
        }

        return {
            balance,
            party_id: partyId,
            party_name: party.name,
        };
    }
}
