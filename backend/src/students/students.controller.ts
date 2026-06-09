import { Controller, Get, UseGuards, Request, BadRequestException, NotFoundException } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UserRole } from '../common/interfaces/user-role.enum';
import { PostingsService } from '../postings/postings.service';
import { MatchingService } from '../matching/matching.service';
import { StudentsService } from './students.service';

@ApiTags('Student')
@Controller('student')
@UseGuards(RolesGuard)
export class StudentsController {
  constructor(
    private readonly postingsService: PostingsService,
    private readonly matchingService: MatchingService,
    private readonly studentsService: StudentsService
  ) {}

  @Get('postings')
  @Roles(UserRole.Student)
  getStudentPostings(@Request() req: any) {
    const studentId = req.user?.userId;
    if (!studentId) {
      throw new BadRequestException('StudentId is required');
    }
    const student = this.studentsService.findById(studentId);
    if (!student) {
      throw new NotFoundException('Student not found');
    }
    const distributed = this.postingsService.listDistributed();
    return distributed.map((posting) => {
      const match = this.matchingService.matchStudentToPosting(student.id, student.skills, posting);
      return {
        posting,
        match
      };
    });
  }
}
