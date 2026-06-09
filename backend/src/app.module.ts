import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PostingsModule } from './postings/postings.module';
import { StudentsModule } from './students/students.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { MatchingModule } from './matching/matching.module';

@Module({
  imports: [PostingsModule, StudentsModule, AnalyticsModule, MatchingModule],
  controllers: [AppController],
  providers: [AppService]
})
export class AppModule {}
