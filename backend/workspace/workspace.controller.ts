import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  type AuthenticatedRequest,
  BearerAuthGuard,
  getConfiguredOwnerEmail,
  maskEmail,
  OwnerAuthGuard,
  ViewerAuthGuard,
} from '../common/bearer-auth.guard.ts';
import type { BrandRecord, CandidateRecord, VoterRecord } from '../common/dto.ts';
import { WorkspaceService } from './workspace.service.ts';

@Controller()
export class WorkspaceController {
  constructor(
    @Inject(WorkspaceService) private readonly workspace: WorkspaceService,
  ) {}

  @Get('health')
  health() {
    return {
      status: 'ok',
      backend: 'nestjs',
      database: 'google-sheets',
      mode: 'shared-master-sheet',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Public branding-only metadata for the Gmail sign-in screen.
   * Does NOT expose voter records or user login lists to unauthenticated callers.
   */
  @Get('public/meta')
  async getPublicMeta() {
    return this.workspace.getPublicMeta();
  }

  /**
   * Verifies ANY Gmail sign-in (Firebase ID token or Google OAuth access token),
   * enforces Admin block status (including edits made directly in the Sheet),
   * and records login history for Admin visibility inside the Users tab.
   */
  @Post('auth/session')
  @UseGuards(ViewerAuthGuard)
  async createSession(@Req() req: AuthenticatedRequest) {
    const user = await this.workspace.verifyAndTrackUserLogin({
      email: req.userEmail,
      displayName: req.displayName,
      photoUrl: req.photoUrl,
      isOwner: req.isOwner,
      incrementCount: true,
    });
    return {
      user,
      isOwner: req.isOwner,
      ownerHint: maskEmail(getConfiguredOwnerEmail()),
    };
  }

  /**
   * Read-only workspace for any verified, non-blocked Gmail user.
   * Never returns the Users list to normal users.
   */
  @Get('viewer/workspace')
  @UseGuards(ViewerAuthGuard)
  async getViewerWorkspace(@Req() req: AuthenticatedRequest) {
    return this.workspace.getViewerWorkspace({
      email: req.userEmail,
      displayName: req.displayName,
      photoUrl: req.photoUrl,
      isOwner: req.isOwner,
    });
  }

  @Get('auth/me')
  @UseGuards(ViewerAuthGuard)
  getAuthMe(@Req() req: AuthenticatedRequest) {
    return {
      email: req.userEmail,
      displayName: req.displayName,
      photoUrl: req.photoUrl,
      emailVerified: req.emailVerified,
      isOwner: req.isOwner,
      authType: req.authType,
      ownerHint: maskEmail(getConfiguredOwnerEmail()),
    };
  }

  @Get('admin/users')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async listAdminUsers(
    @Req() req: AuthenticatedRequest,
    @Query('spreadsheetId') spreadsheetId: string,
  ) {
    return this.workspace.syncAndListUsers(req.googleAccessToken, spreadsheetId);
  }

  @Post('admin/users/sync')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async syncAdminUsers(
    @Req() req: AuthenticatedRequest,
    @Query('spreadsheetId') spreadsheetId: string,
  ) {
    return this.workspace.syncAndListUsers(req.googleAccessToken, spreadsheetId);
  }

  @Patch('admin/users/:email')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async updateAdminUser(
    @Req() req: AuthenticatedRequest,
    @Query('spreadsheetId') spreadsheetId: string,
    @Param('email') email: string,
    @Body() body: { status?: 'active' | 'blocked'; notes?: string },
  ) {
    const decodedEmail = decodeURIComponent(email);
    const users = await this.workspace.updateUserAccess(
      req.googleAccessToken,
      spreadsheetId,
      decodedEmail,
      body || {},
    );
    return { users };
  }

  @Delete('admin/users/:email')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async deleteAdminUser(
    @Req() req: AuthenticatedRequest,
    @Query('spreadsheetId') spreadsheetId: string,
    @Param('email') email: string,
  ) {
    const decodedEmail = decodeURIComponent(email);
    const users = await this.workspace.deleteUserRecord(
      req.googleAccessToken,
      spreadsheetId,
      decodedEmail,
    );
    return { users };
  }

  @Get('admin/master-sheet')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  getMasterSheet() {
    return this.workspace.getMasterSheetStatus();
  }

  @Post('admin/master-sheet')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async setMasterSheet(
    @Req() req: AuthenticatedRequest,
    @Body() body: { spreadsheetId?: string; makePublic?: boolean },
  ) {
    if (!body?.spreadsheetId || typeof body.spreadsheetId !== 'string') {
      throw new BadRequestException('spreadsheetId is required.');
    }
    return this.workspace.setMasterSpreadsheet(
      req.googleAccessToken,
      body.spreadsheetId,
      Boolean(body.makePublic),
    );
  }

  @Post('admin/master-sheet/public-access')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async setMasterPublicAccess(
    @Req() req: AuthenticatedRequest,
    @Body() body: { spreadsheetId?: string; enabled?: boolean },
  ) {
    if (!body?.spreadsheetId || typeof body.spreadsheetId !== 'string') {
      throw new BadRequestException('spreadsheetId is required.');
    }
    return this.workspace.setMasterPublicAccess(
      req.googleAccessToken,
      body.spreadsheetId,
      Boolean(body.enabled),
    );
  }

  @Get('spreadsheets')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async listSpreadsheets(@Req() req: AuthenticatedRequest) {
    const spreadsheets = await this.workspace.listSpreadsheets(req.googleAccessToken);
    return { spreadsheets };
  }

  @Post('spreadsheets')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async createSpreadsheet(
    @Req() req: AuthenticatedRequest,
    @Body() body: { title?: string },
  ) {
    const spreadsheet = await this.workspace.createSpreadsheet(
      req.googleAccessToken,
      body?.title,
    );
    return { spreadsheet };
  }

  @Get('workspace/bootstrap')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async bootstrap(
    @Req() req: AuthenticatedRequest,
    @Query('spreadsheetId') spreadsheetId?: string,
  ) {
    return this.workspace.bootstrap(req.googleAccessToken, spreadsheetId);
  }

  @Put('workspace/brand')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async saveBrand(
    @Req() req: AuthenticatedRequest,
    @Query('spreadsheetId') spreadsheetId: string,
    @Body() body: Partial<BrandRecord>,
  ) {
    const brand = await this.workspace.saveBrand(
      req.googleAccessToken,
      spreadsheetId,
      body,
    );
    return { brand };
  }

  @Put('workspace/candidates/:id')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async upsertCandidate(
    @Req() req: AuthenticatedRequest,
    @Query('spreadsheetId') spreadsheetId: string,
    @Param('id') id: string,
    @Body() body: Partial<CandidateRecord>,
  ) {
    const candidate = await this.workspace.upsertCandidate(
      req.googleAccessToken,
      spreadsheetId,
      id,
      body,
    );
    return { candidate };
  }

  @Post('workspace/candidates/:id/activate')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async activateCandidate(
    @Req() req: AuthenticatedRequest,
    @Query('spreadsheetId') spreadsheetId: string,
    @Param('id') id: string,
  ) {
    const candidates = await this.workspace.activateCandidate(
      req.googleAccessToken,
      spreadsheetId,
      id,
    );
    return { candidates };
  }

  @Delete('workspace/candidates/:id')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async deleteCandidate(
    @Req() req: AuthenticatedRequest,
    @Query('spreadsheetId') spreadsheetId: string,
    @Param('id') id: string,
  ) {
    await this.workspace.deleteCandidate(
      req.googleAccessToken,
      spreadsheetId,
      id,
    );
    return { deleted: true, id };
  }

  @Put('workspace/voters/:id')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async upsertVoter(
    @Req() req: AuthenticatedRequest,
    @Query('spreadsheetId') spreadsheetId: string,
    @Param('id') id: string,
    @Body() body: Partial<VoterRecord>,
  ) {
    const voter = await this.workspace.upsertVoter(
      req.googleAccessToken,
      spreadsheetId,
      id,
      body,
    );
    return { voter };
  }

  @Post('workspace/voters/batch')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async batchUpsertVoters(
    @Req() req: AuthenticatedRequest,
    @Query('spreadsheetId') spreadsheetId: string,
    @Body() body: { voters?: Array<Partial<VoterRecord>> },
  ) {
    if (!Array.isArray(body?.voters) || body.voters.length === 0) {
      throw new BadRequestException('voters array is required.');
    }
    const voters = await this.workspace.batchUpsertVoters(
      req.googleAccessToken,
      spreadsheetId,
      body.voters,
    );
    return { voters };
  }

  @Delete('workspace/voters/:id')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async deleteVoter(
    @Req() req: AuthenticatedRequest,
    @Query('spreadsheetId') spreadsheetId: string,
    @Param('id') id: string,
  ) {
    await this.workspace.deleteVoter(req.googleAccessToken, spreadsheetId, id);
    return { deleted: true, id };
  }

  @Post('workspace/print-logs')
  @UseGuards(BearerAuthGuard, OwnerAuthGuard)
  async recordPrintLog(
    @Req() req: AuthenticatedRequest,
    @Query('spreadsheetId') spreadsheetId: string,
    @Body()
    body: {
      voterIds: string[];
      candidateId: string;
      mode: string;
      summaryLabel: string;
    },
  ) {
    return this.workspace.recordPrintLog(
      req.googleAccessToken,
      spreadsheetId,
      body,
    );
  }
}
