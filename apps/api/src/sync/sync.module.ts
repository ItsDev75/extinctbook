import { Module } from '@nestjs/common';
import { SyncService } from './sync.service';
import { SyncController } from './sync.controller';
import { CommonModule } from '../common/common.module';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';

@Module({
    imports: [CommonModule, AuditModule, AuthModule],
    controllers: [SyncController],
    providers: [SyncService],
})
export class SyncModule { }
