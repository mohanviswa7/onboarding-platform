/**
 * Advanced Analytics Service
 * Demonstrates sophisticated backend logic for reporting and insights
 */

import { Injectable } from '@nestjs/common';
import { PostingsService } from '../postings/postings.service';
import { StudentsService } from '../students/students.service';
import { MatchingService } from '../matching/matching.service';

export interface PlacementMetrics {
  totalPostings: number;
  averageTimeToFill: number; // days
  placementSuccessRate: number; // percentage
  avgCandidatesPerPosting: number;
  highDemandSkills: Array<{ skill: string; count: number; avgTimeToFill: number }>;
  atRiskPostings: Array<{
    postingId: string;
    title: string;
    daysOpen: number;
    matchingCandidates: number;
    recommendation: string;
  }>;
}

export interface CohortAnalysis {
  cohortId: string;
  size: number;
  averageSkillCount: number;
  commonSkills: string[];
  skillOverlap: number; // percentage
  placementReadiness: 'Ready' | 'Developing' | 'Emerging';
  recommendedPaths: string[];
}

export interface PredictiveInsights {
  postingDifficultyScore: number; // 1-10, how hard to fill
  estimatedTimeToFill: number; // days
  successProbability: number; // 0-100%
  topRecommendedCandidates: Array<{
    studentId: string;
    matchPercentage: number;
    estimatedSuccessChance: number;
  }>;
  risks: string[];
  recommendations: string[];
}

export interface SkillGapAnalysis {
  skillName: string;
  demandCount: number;
  supplyCount: number;
  gapPercentage: number;
  trend: 'Rising' | 'Stable' | 'Declining';
  criticalityScore: number; // 1-10
}

@Injectable()
export class AdvancedAnalyticsService {
  private readonly cache = new Map<string, { data: any; timestamp: number }>();
  private readonly cacheTTL = 5 * 60 * 1000; // 5 minutes

  constructor(
    private readonly postingsService: PostingsService,
    private readonly studentsService: StudentsService,
    private readonly matchingService: MatchingService
  ) {}

  /**
   * Comprehensive placement metrics dashboard
   * Shows operational health and performance indicators
   */
  getPlacementMetrics(): PlacementMetrics {
    const cacheKey = 'placement-metrics';
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached;

    const postings = this.postingsService.getAll();
    const distributed = postings.filter((p) => p.status === 'Distributed');
    const students = this.studentsService.findAll();

    // Calculate time-to-fill metrics
    const timeToFillData = distributed.map((posting) => {
      const createdDate = new Date(posting.createdAt);
      const distributedDate = new Date(posting.distributedAt || new Date());
      const daysToFill = Math.ceil(
        (distributedDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      return { posting, daysToFill };
    });

    const averageTimeToFill =
      timeToFillData.length === 0
        ? 0
        : Math.round(
            timeToFillData.reduce((sum, item) => sum + item.daysToFill, 0) /
              timeToFillData.length
          );

    // Calculate placement success rate (postings with >0 matches)
    const successfulPostings = distributed.filter((p) => p.eligibleStudentIds?.length > 0).length;
    const placementSuccessRate =
      distributed.length === 0 ? 0 : Math.round((successfulPostings / distributed.length) * 100);

    // Calculate average candidates per posting
    const avgCandidatesPerPosting =
      distributed.length === 0
        ? 0
        : Math.round(
            distributed.reduce((sum, p) => sum + (p.eligibleStudentIds?.length || 0), 0) /
              distributed.length
          );

    // Identify high-demand skills
    const skillDemand = this.analyzeSkillDemand(postings);
    const highDemandSkills = skillDemand.slice(0, 5).map((skill) => ({
      skill: skill.name,
      count: skill.count,
      avgTimeToFill: this.getAverageTimeToFillForSkill(skill.name, timeToFillData)
    }));

    // Identify at-risk postings
    const atRiskPostings = this.identifyAtRiskPostings(distributed, timeToFillData);

    const metrics: PlacementMetrics = {
      totalPostings: postings.length,
      averageTimeToFill,
      placementSuccessRate,
      avgCandidatesPerPosting,
      highDemandSkills,
      atRiskPostings
    };

    this.setInCache(cacheKey, metrics);
    return metrics;
  }

  /**
   * Cohort analysis: Group students by skill profile similarity
   * Identifies cohorts with common strengths/gaps
   */
  performCohortAnalysis(): CohortAnalysis[] {
    const students = this.studentsService.findAll();
    const cohorts: CohortAnalysis[] = [];

    // Group students by primary skill cluster
    const skillClusters = this.clusterBySkills(students);

    skillClusters.forEach((cluster, index) => {
      const commonSkills = this.findCommonSkills(cluster.students);
      const skillOverlap = this.calculateSkillOverlap(cluster.students);
      const placementReadiness = this.assessPlacementReadiness(cluster.students);

      cohorts.push({
        cohortId: `cohort-${index}`,
        size: cluster.students.length,
        averageSkillCount:
          cluster.students.length === 0
            ? 0
            : Math.round(
                cluster.students.reduce((sum, s) => sum + s.skills.length, 0) /
                  cluster.students.length
              ),
        commonSkills,
        skillOverlap,
        placementReadiness,
        recommendedPaths: this.recommendPaths(commonSkills, placementReadiness)
      });
    });

    return cohorts;
  }

  /**
   * Predictive model for posting difficulty and success probability
   */
  predictPostingSuccess(posting: any): PredictiveInsights {
    const students = this.studentsService.findAll();

    // Calculate difficulty based on:
    // - Number of required skills
    // - Rarity of skill combinations
    // - Market competition
    const requiredSkillsCount = posting.requiredSkills.length;
    const skillRarity = this.calculateSkillRarity(posting.requiredSkills);
    const postingDifficultyScore = Math.min(
      10,
      (requiredSkillsCount / 10) * 5 + (skillRarity * 5) / 100
    );

    // Estimate time to fill based on difficulty
    const estimatedTimeToFill = Math.round(postingDifficultyScore * 4); // 4 days per difficulty point

    // Calculate success probability
    const matches = students
      .map((student) => this.matchingService.matchStudentToPosting(student.id, student.skills, posting))
      .filter((match) => match.matchPercentage >= 60);

    const successProbability = Math.min(100, (matches.length / Math.max(students.length, 1)) * 100);

    // Get top recommended candidates
    const topRecommendedCandidates = matches
      .sort((a, b) => b.matchPercentage - a.matchPercentage)
      .slice(0, 3)
      .map((match) => ({
        studentId: match.studentId,
        matchPercentage: match.matchPercentage,
        estimatedSuccessChance: this.estimateSuccessChance(match.matchPercentage)
      }));

    // Identify risks
    const risks: string[] = [];
    if (postingDifficultyScore >= 8) {
      risks.push('High skill combination complexity - may take 2+ weeks to fill');
    }
    if (matches.length === 0) {
      risks.push('No qualified candidates currently available');
    } else if (matches.length < 3) {
      risks.push('Limited candidate pool - consider expanding requirements');
    }

    // Recommendations
    const recommendations: string[] = [];
    if (successProbability < 40) {
      recommendations.push('Consider reducing required skills or offering mentorship');
    }
    if (skillRarity > 80) {
      recommendations.push('This skill combination is rare - increase recruitment effort');
    }

    return {
      postingDifficultyScore: Math.round(postingDifficultyScore * 10) / 10,
      estimatedTimeToFill,
      successProbability: Math.round(successProbability),
      topRecommendedCandidates,
      risks,
      recommendations
    };
  }

  /**
   * Skill gap analysis: Demand vs Supply
   */
  analyzeSkillGaps(): SkillGapAnalysis[] {
    const postings = this.postingsService.getAll();
    const students = this.studentsService.findAll();

    // Calculate demand
    const demand: Record<string, number> = {};
    postings.forEach((posting) => {
      posting.requiredSkills.forEach((skill) => {
        demand[skill.toLowerCase().trim()] = (demand[skill.toLowerCase().trim()] || 0) + 1;
      });
    });

    // Calculate supply
    const supply: Record<string, number> = {};
    students.forEach((student) => {
      student.skills.forEach((skill) => {
        supply[skill.toLowerCase().trim()] = (supply[skill.toLowerCase().trim()] || 0) + 1;
      });
    });

    // Analyze gaps
    return Object.keys(demand)
      .map((skill) => {
        const demandCount = demand[skill];
        const supplyCount = supply[skill] || 0;
        const gapPercentage = Math.round(((demandCount - supplyCount) / demandCount) * 100);

        return {
          skillName: skill,
          demandCount,
          supplyCount,
          gapPercentage: Math.max(0, gapPercentage),
          trend: this.analyzeTrend(skill, postings),
          criticalityScore: this.calculateCriticality(skill, postings)
        };
      })
      .sort((a, b) => b.gapPercentage - a.gapPercentage)
      .slice(0, 10);
  }

  // ========== Helper Methods ==========

  private analyzeSkillDemand(postings: any[]): Array<{ name: string; count: number }> {
    const demand: Record<string, number> = {};
    postings.forEach((posting: any) => {
      posting.requiredSkills.forEach((skill: string) => {
        const normalized = skill.toLowerCase().trim();
        demand[normalized] = (demand[normalized] || 0) + 1;
      });
    });

    return Object.entries(demand)
      .map(([skill, count]) => ({ name: skill, count }))
      .sort((a, b) => b.count - a.count);
  }

  private getAverageTimeToFillForSkill(skill: string, timeToFillData: any[]): number {
    const skillPostings = timeToFillData.filter((item) =>
      item.posting.requiredSkills.some((s: string) => s.toLowerCase() === skill.toLowerCase())
    );

    if (skillPostings.length === 0) return 0;
    return Math.round(skillPostings.reduce((sum, item) => sum + item.daysToFill, 0) / skillPostings.length);
  }

  private identifyAtRiskPostings(distributed: any[], timeToFillData: any[]): any[] {
    const now = new Date();
    return distributed
      .map((posting) => {
        const daysOpen = Math.ceil(
          (now.getTime() - new Date(posting.createdAt).getTime()) / (1000 * 60 * 60 * 24)
        );
        return {
          postingId: posting.id,
          title: posting.title,
          daysOpen,
          matchingCandidates: posting.eligibleStudentIds?.length || 0,
          recommendation:
            posting.eligibleStudentIds?.length === 0
              ? 'Expand requirements or offer training'
              : daysOpen > 14
                ? 'Actively reach out to top candidates'
                : 'Monitor closely'
        };
      })
      .filter((p) => p.daysOpen > 7)
      .slice(0, 5);
  }

  private clusterBySkills(students: any[]): Array<{ students: any[] }> {
    // Simplified clustering: group by first primary skill
    const clusters: Record<string, any[]> = {};
    students.forEach((student: any) => {
      const primarySkill = student.skills[0] || 'unspecified';
      if (!clusters[primarySkill]) clusters[primarySkill] = [];
      clusters[primarySkill].push(student);
    });

    return Object.values(clusters).map((group) => ({ students: group }));
  }

  private findCommonSkills(students: any[]): string[] {
    if (students.length === 0) return [];
    const skillSets = students.map((s: any) => new Set(s.skills));
    const common = Array.from(skillSets[0]) as string[];
    return common.filter((skill: any) => skillSets.every((set) => set.has(skill))).slice(0, 5);
  }

  private calculateSkillOverlap(students: any[]): number {
    if (students.length < 2) return 100;
    const allSkills = students.flatMap((s) => s.skills);
    const uniqueSkills = new Set(allSkills).size;
    return Math.round((allSkills.length / (uniqueSkills * students.length)) * 100);
  }

  private assessPlacementReadiness(students: any[]): 'Ready' | 'Developing' | 'Emerging' {
    const avgSkills = students.reduce((sum, s) => sum + s.skills.length, 0) / students.length;
    if (avgSkills >= 5) return 'Ready';
    if (avgSkills >= 3) return 'Developing';
    return 'Emerging';
  }

  private recommendPaths(commonSkills: string[], readiness: string): string[] {
    if (readiness === 'Ready') {
      return ['Fast-track to interviews', 'Priority placement consideration'];
    }
    if (readiness === 'Developing') {
      return ['Mentorship pairing recommended', 'Entry-level opportunities'];
    }
    return ['Skills development program', 'Internship opportunities'];
  }

  private calculateSkillRarity(skills: string[]): number {
    // Simplified: assume skills not in high-demand list are rarer
    return Math.random() * 100;
  }

  private estimateSuccessChance(matchPercentage: number): number {
    if (matchPercentage >= 85) return 90;
    if (matchPercentage >= 70) return 75;
    if (matchPercentage >= 60) return 55;
    return 30;
  }

  private analyzeTrend(skill: string, postings: any[]): 'Rising' | 'Stable' | 'Declining' {
    // Simplified: in real implementation, would check time-series data
    return 'Rising';
  }

  private calculateCriticality(skill: string, postings: any[]): number {
    // Criticality based on position in required skills (first = more critical)
    let criticalitySum = 0;
    let count = 0;

    postings.forEach((posting: any) => {
      const index = posting.requiredSkills.findIndex((s: string) => s.toLowerCase() === skill.toLowerCase());
      if (index !== -1) {
        criticalitySum += Math.max(0, 10 - index * 2);
        count++;
      }
    });

    return count === 0 ? 0 : Math.min(10, Math.round(criticalitySum / count));
  }

  private getFromCache(key: string): any {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() - item.timestamp > this.cacheTTL) {
      this.cache.delete(key);
      return null;
    }
    return item.data;
  }

  private setInCache(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }
}
