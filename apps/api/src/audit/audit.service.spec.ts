import { Test, TestingModule } from '@nestjs/testing';
import { AuditService } from './audit.service';
import { PrismaService } from '../common/prisma.service';
import { AuditAction } from '@extinctbook/shared-types';

describe('AuditService', () => {
    let service: AuditService;
    let prisma: PrismaService;

    const mockPrismaService = {
        auditLog: {
            create: jest.fn(),
            findMany: jest.fn(),
        },
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuditService,
                { provide: PrismaService, useValue: mockPrismaService },
            ],
        }).compile();

        service = module.get<AuditService>(AuditService);
        prisma = module.get<PrismaService>(PrismaService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should create an audit log via transaction', async () => {
        const tx = { auditLog: { create: jest.fn() } } as any;
        const data = {
            businessId: 'biz-1',
            entityType: 'User',
            entityId: 'user-1',
            action: AuditAction.CREATE,
            performedBy: 'user-0'
        };

        await service.createAuditLog(tx, data);

        expect(tx.auditLog.create).toHaveBeenCalledWith({
            data: {
                business_id: data.businessId,
                entity_type: data.entityType,
                entity_id: data.entityId,
                action: data.action,
                performed_by: data.performedBy,
                old_data: expect.anything(),
                new_data: expect.anything(),
            }
        });
    });
});
