import { Module, forwardRef } from '@nestjs/common';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';
import { MatchingModule } from '../matching/matching.module';
import { PostingsModule } from '../postings/postings.module';

@Module({
  imports: [MatchingModule, forwardRef(() => PostingsModule)],
  controllers: [StudentsController],
  providers: [StudentsService],
  exports: [StudentsService]
})
export class StudentsModule {}
