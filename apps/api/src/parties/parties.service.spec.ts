import { Test, TestingModule } from '@nestjs/testing';
import { PartiesService } from './parties.service';
import { PrismaService } from '../common/prisma.service';
import { AuditService } from '../audit/audit.service';
import { PartyType } from '@extinctbook/shared-types';

describe('PartiesService', () => {
    let service: PartiesService;
    let prisma: PrismaService;
    let audit: AuditService;

    const mockPrismaService = {
        $transaction: jest.fn((cb) => cb({
            party: { create: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
        })),
        party: {
            findMany: jest.fn(),
            findFirst: jest.fn(),
        }
    };

    const mockAuditService = {
        createAuditLog: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                PartiesService,
                { provide: PrismaService, useValue: mockPrismaService },
                { provide: AuditService, useValue: mockAuditService },
            ],
        }).compile();

        service = module.get<PartiesService>(PartiesService);
        prisma = module.get<PrismaService>(PrismaService);
        audit = module.get<AuditService>(AuditService);
    });

    it('should create a party', async () => {
        const partyData = {
            name: 'Test Party',
            type: PartyType.CUSTOMER,
            opening_balance: 0,
            phone: '123'
        };

        // Mock inside transaction
        const tx = {
            party: {
                create: jest.fn().mockResolvedValue({ id: '1', ...partyData }),
            }
        };
        (mockPrismaService.$transaction as jest.Mock).mockImplementation((cb) => cb(tx));

        const result = await service.create('biz-1', 'user-1', partyData);

        expect(tx.party.create).toHaveBeenCalled();
        expect(mockAuditService.createAuditLog).toHaveBeenCalled();
        expect(result).toEqual(expect.objectContaining({ name: 'Test Party' }));
    });
});
