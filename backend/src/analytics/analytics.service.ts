import { Injectable } from '@nestjs/common';
import { PostingsService } from '../postings/postings.service';
import { StudentsService } from '../students/students.service';
import { MatchingService } from '../matching/matching.service';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly postingsService: PostingsService,
    private readonly studentsService: StudentsService,
    private readonly matchingService: MatchingService
  ) {}

  getPostingOverview() {
    const postings = this.postingsService.getAll();
    const byStatus = postings.reduce((acc, posting) => {
      acc[posting.status] = (acc[posting.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalPostings: postings.length,
      postingsByStatus: byStatus
    };
  }

  getSkillDemandAnalysis() {
    const postings = this.postingsService.getAll();
    const demand: Record<string, number> = {};
    postings.forEach((posting) => {
      posting.requiredSkills.forEach((skill) => {
        const normalized = skill.trim().toLowerCase();
        demand[normalized] = (demand[normalized] || 0) + 1;
      });
    });
    const topDemandedSkills = Object.entries(demand)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([skill, count]) => ({ skill, count }));
    return { topDemandedSkills };
  }

  getMatchingInsights() {
    const postings = this.postingsService.listDistributed();
    const students = this.studentsService.findAll();
    const allMatches = postings.flatMap((posting) =>
      students.map((student) =>
        this.matchingService.matchStudentToPosting(student.id, student.skills, posting)
      )
    );

    const averageMatchPercentage =
      allMatches.length === 0
        ? 0
        : Math.round(
            allMatches.reduce((sum, item) => sum + item.matchPercentage, 0) / allMatches.length
          );

    const studentsAbove80 = students.filter((student) =>
      postings.some((posting) => {
        const result = this.matchingService.matchStudentToPosting(student.id, student.skills, posting);
        return result.matchPercentage >= 80;
      })
    );

    return {
      averageMatchPercentage,
      studentsAbove80Percent: studentsAbove80.map((student) => ({
        studentId: student.id,
        name: student.name
      }))
    };
  }

  getPlacementOfficerDashboard() {
    const postings = this.postingsService.getAll();
    const distributed = this.postingsService.listDistributed();
    const students = this.studentsService.findAll();
    return {
      distributedPostings: distributed.length,
      pendingReviews: postings.filter((posting) => posting.status === 'SubmittedToPO').length,
      readyForDistribution: postings.filter((posting) => posting.status === 'POApproved').length,
      totalStudents: students.length,
      recommendedActions: 'Review submitted postings and distribute the highest-demand placements to eligible candidates first.'
    };
  }
}
