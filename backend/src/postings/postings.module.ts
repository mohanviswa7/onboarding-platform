import { Module, forwardRef } from '@nestjs/common';
import { PostingsController } from './postings.controller';
import { PostingsService } from './postings.service';
import { MatchingModule } from '../matching/matching.module';
import { StudentsModule } from '../students/students.module';

@Module({
  imports: [MatchingModule, forwardRef(() => StudentsModule)],
  controllers: [PostingsController],
  providers: [PostingsService],
  exports: [PostingsService]
})
export class PostingsModule {}
