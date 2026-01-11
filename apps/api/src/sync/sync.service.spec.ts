import { Test, TestingModule } from '@nestjs/testing';
import { SyncService } from './sync.service';
import { PrismaService } from '../common/prisma.service';
import { AuditService } from '../audit/audit.service';

describe('SyncService', () => {
    let service: SyncService;

    const mockPrismaService = {
        $transaction: jest.fn((cb) => cb({
            party: { create: jest.fn(), update: jest.fn() },
            ledgerEntry: { create: jest.fn(), update: jest.fn() },
            syncLog: { create: jest.fn() },
        })),
    };

    const mockAuditService = {
        createAuditLog: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                SyncService,
                { provide: PrismaService, useValue: mockPrismaService },
                { provide: AuditService, useValue: mockAuditService },
            ],
        }).compile();

        service = module.get<SyncService>(SyncService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
