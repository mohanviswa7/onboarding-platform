import { Module, forwardRef } from '@nestjs/common';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { PostingsModule } from '../postings/postings.module';
import { StudentsModule } from '../students/students.module';
import { MatchingModule } from '../matching/matching.module';

@Module({
  imports: [forwardRef(() => PostingsModule), StudentsModule, MatchingModule],
  controllers: [AnalyticsController],
  providers: [AnalyticsService]
})
export class AnalyticsModule {}
