import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { PostingEntity } from './entities/posting.entity';
import { CreatePostingDto } from './dto/create-posting.dto';
import { PostingStatus } from '../common/enums/posting-status.enum';
import { MatchingService } from '../matching/matching.service';
import { StudentsService } from '../students/students.service';

@Injectable()
export class PostingsService {
  private postings: PostingEntity[] = [];

  constructor(
    private readonly matchingService: MatchingService,
    private readonly studentsService: StudentsService
  ) {}

  create(dto: CreatePostingDto): PostingEntity {
    const posting = new PostingEntity({
      id: uuidv4(),
      title: dto.title,
      description: dto.description,
      requiredSkills: dto.requiredSkills,
      recruiterId: dto.recruiterId
    });
    this.postings.push(posting);
    return posting;
  }

  findById(id: string): PostingEntity {
    const posting = this.postings.find((item) => item.id === id);
    if (!posting) {
      throw new NotFoundException('Posting not found');
    }
    return posting;
  }

  submit(id: string, recruiterId: string): PostingEntity {
    const posting = this.findById(id);
    if (posting.status !== PostingStatus.Draft) {
      throw new BadRequestException('Only Draft postings can be submitted');
    }
    if (posting.recruiterId !== recruiterId) {
      throw new BadRequestException('Recruiter does not own this posting');
    }
    posting.status = PostingStatus.SubmittedToPO;
    posting.updatedAt = new Date().toISOString();
    return posting;
  }

  approve(id: string): PostingEntity {
    const posting = this.findById(id);
    if (posting.status !== PostingStatus.SubmittedToPO) {
      throw new BadRequestException('Only SubmittedToPO postings can be approved');
    }
    posting.status = PostingStatus.POApproved;
    posting.updatedAt = new Date().toISOString();
    return posting;
  }

  reject(id: string): PostingEntity {
    const posting = this.findById(id);
    if (posting.status !== PostingStatus.SubmittedToPO) {
      throw new BadRequestException('Only SubmittedToPO postings can be rejected');
    }
    posting.status = PostingStatus.Rejected;
    posting.updatedAt = new Date().toISOString();
    return posting;
  }

  distribute(id: string): PostingEntity {
    const posting = this.findById(id);
    if (posting.status !== PostingStatus.POApproved) {
      throw new BadRequestException('Only POApproved postings can be distributed');
    }
    const students = this.studentsService.findAll();
    const eligible = this.matchingService.matchStudentsForPosting(posting, students);
    posting.eligibleStudentIds = eligible.map((item) => item.studentId);
    posting.status = PostingStatus.Distributed;
    posting.distributedAt = new Date().toISOString();
    posting.updatedAt = new Date().toISOString();
    return posting;
  }

  listDistributed(): PostingEntity[] {
    return this.postings.filter((posting) => posting.status === PostingStatus.Distributed);
  }

  getAll(): PostingEntity[] {
    return [...this.postings];
  }
}
