import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { BusinessesModule } from './businesses/businesses.module';
import { LedgerModule } from './ledger/ledger.module';
import { CommonModule } from './common/common.module';
import { PartiesModule } from './parties/parties.module';
import { AuditModule } from './audit/audit.module';
import { SyncModule } from './sync/sync.module';
import { ErrorsController } from './common/errors.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    UsersModule,
    BusinessesModule,
    LedgerModule,
    CommonModule,
    PartiesModule,
    AuditModule,
    SyncModule
  ],
  controllers: [AppController, ErrorsController],
  providers: [AppService],
})
export class AppModule { }
