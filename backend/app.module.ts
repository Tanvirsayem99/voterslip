import { Module } from '@nestjs/common';
import { SheetsService } from './sheets/sheets.service.ts';
import { WorkspaceController } from './workspace/workspace.controller.ts';
import { WorkspaceService } from './workspace/workspace.service.ts';

@Module({
  controllers: [WorkspaceController],
  providers: [SheetsService, WorkspaceService],
})
export class AppModule {}
