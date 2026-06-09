import { Controller, Post, Patch, Body, Param, UseGuards, Request, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PostingsService } from './postings.service';
import { CreatePostingDto } from './dto/create-posting.dto';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UserRole } from '../common/interfaces/user-role.enum';

@ApiTags('Postings')
@Controller('postings')
@UseGuards(RolesGuard)
export class PostingsController {
  constructor(private readonly postingsService: PostingsService) {}

  @Post()
  @Roles(UserRole.Recruiter)
  create(@Body() dto: CreatePostingDto) {
    return this.postingsService.create(dto);
  }

  @Get()
  @Roles(UserRole.Recruiter, UserRole.PlacementOfficer)
  getAll() {
    return this.postingsService.getAll();
  }

  @Patch(':id/submit')
  @Roles(UserRole.Recruiter)
  submit(@Param('id') id: string, @Request() req: any) {
    return this.postingsService.submit(id, req.user.userId);
  }

  @Patch(':id/approve')
  @Roles(UserRole.PlacementOfficer)
  approve(@Param('id') id: string) {
    return this.postingsService.approve(id);
  }

  @Patch(':id/reject')
  @Roles(UserRole.PlacementOfficer)
  reject(@Param('id') id: string) {
    return this.postingsService.reject(id);
  }

  @Patch(':id/distribute')
  @Roles(UserRole.PlacementOfficer)
  distribute(@Param('id') id: string) {
    return this.postingsService.distribute(id);
  }
}
