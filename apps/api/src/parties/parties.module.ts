import { Module } from '@nestjs/common';
import { PartiesService } from './parties.service';
import { PartiesController } from './parties.controller';
import { CommonModule } from '../common/common.module';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';

@Module({
    imports: [CommonModule, AuditModule, AuthModule],
    controllers: [PartiesController],
    providers: [PartiesService],
    exports: [PartiesService]
})
export class PartiesModule { }
