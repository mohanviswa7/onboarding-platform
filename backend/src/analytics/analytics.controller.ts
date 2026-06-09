import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../common/interfaces/user-role.enum';

@ApiTags('Analytics')
@Controller('analytics')
@UseGuards(RolesGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('posting-overview')
  @Roles(UserRole.PlacementOfficer)
  postingOverview() {
    return this.analyticsService.getPostingOverview();
  }

  @Get('skill-demand')
  @Roles(UserRole.PlacementOfficer)
  skillDemand() {
    return this.analyticsService.getSkillDemandAnalysis();
  }

  @Get('match-insights')
  @Roles(UserRole.PlacementOfficer)
  matchInsights() {
    return this.analyticsService.getMatchingInsights();
  }

  @Get('dashboard')
  @Roles(UserRole.PlacementOfficer)
  placementDashboard() {
    return this.analyticsService.getPlacementOfficerDashboard();
  }
}
