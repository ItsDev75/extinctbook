import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { RolesGuard } from './roles.guard';
import { ErrorsService } from './errors.service';

@Global()
@Module({
    providers: [PrismaService, RolesGuard, ErrorsService],
    exports: [PrismaService, RolesGuard, ErrorsService],
})
export class CommonModule { }
