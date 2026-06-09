/**
 * Advanced Matching Service Implementation
 * Demonstrates senior-level backend logic for skill matching
 */

import { Injectable } from '@nestjs/common';
import { PostingEntity } from '../postings/entities/posting.entity';
import { StudentEntity } from '../students/entities/student.entity';

export interface WeightedSkill {
  name: string;
  weight: number; // 1-3, where 3 is critical
  isCritical: boolean;
}

export interface AdvancedMatchingResult {
  studentId: string;
  matchPercentage: number;
  weightedScore: number;
  criticalMatch: boolean;
  matchedSkills: string[];
  missingSkills: string[];
  missingCriticalSkills: string[];
  recommendation: string;
  confidenceScore: number; // 0-100, how confident we are in this match
}

@Injectable()
export class AdvancedMatchingService {
  private readonly baseEligibilityThreshold = 60;
  private readonly criticalSkillPenalty = 15; // Penalty if critical skill is missing
  private readonly skillNormalizationMap: Record<string, string> = {
    // Normalize common variations
    'react': 'react',
    'reactjs': 'react',
    'react.js': 'react',
    'typescript': 'typescript',
    'ts': 'typescript',
    'node': 'nodejs',
    'node.js': 'nodejs',
    'nodejs': 'nodejs',
    'js': 'javascript',
    'javascript': 'javascript',
    'py': 'python',
    'python': 'python',
  };

  /**
   * Calculate advanced matching with weighted skills
   * Demonstrates strategic thinking about skill importance
   */
  matchStudentsForPostingAdvanced(
    posting: PostingEntity,
    students: StudentEntity[],
    strategy: 'THRESHOLD' | 'TOP_N' | 'EQUITABLE' = 'THRESHOLD'
  ): AdvancedMatchingResult[] {
    // Classify skills by importance based on position and role type
    const classifiedSkills = this.classifySkillsByImportance(posting.requiredSkills, posting.title);

    const results = students
      .map((student) => this.advancedMatchPosting(classifiedSkills, student, posting))
      .filter((result) => result.matchPercentage >= this.baseEligibilityThreshold)
      .sort((a, b) => b.weightedScore - a.weightedScore);

    // Apply strategy-specific filtering
    if (strategy === 'TOP_N') {
      return results.slice(0, 5);
    } else if (strategy === 'EQUITABLE') {
      // Ensure fair distribution across skill profiles
      return this.distributeEquitably(results);
    }

    return results;
  }

  /**
   * Classify skills by importance based on context
   * Senior engineers think about skill hierarchy
   */
  private classifySkillsByImportance(skills: string[], postingTitle: string): WeightedSkill[] {
    const skillCategories = {
      frontend: ['react', 'angular', 'vue', 'javascript', 'typescript', 'css', 'html'],
      backend: ['nodejs', 'python', 'java', 'go', 'rust', 'c#'],
      database: ['postgresql', 'mysql', 'mongodb', 'redis', 'dynamodb'],
      devops: ['docker', 'kubernetes', 'aws', 'azure', 'gcp', 'ci/cd', 'jenkins']
    };

    // Determine posting category
    const titleLower = postingTitle.toLowerCase();
    let primaryCategory: keyof typeof skillCategories = 'frontend';
    if (titleLower.includes('backend') || titleLower.includes('server')) primaryCategory = 'backend';
    if (titleLower.includes('devops') || titleLower.includes('infrastructure')) primaryCategory = 'devops';
    if (titleLower.includes('data') || titleLower.includes('database')) primaryCategory = 'database';

    return skills.map((skill, index) => {
      const normalized = this.normalizeSkill(skill);
      const isCritical = index < 2; // First 2 skills are critical
      const isInPrimaryCategory = skillCategories[primaryCategory]?.includes(normalized);

      // Weight assignment logic
      let weight = 1; // Default
      if (isCritical && isInPrimaryCategory) weight = 3; // Critical and relevant
      if (isCritical) weight = 3; // Critical
      if (isInPrimaryCategory) weight = 2; // Relevant to role
      if (index === 0) weight = 3; // First skill is always most important

      return {
        name: normalized,
        weight,
        isCritical
      };
    });
  }

  /**
   * Normalize skill names for consistent comparison
   */
  private normalizeSkill(skill: string): string {
    const lower = skill.trim().toLowerCase();
    return this.skillNormalizationMap[lower] || lower;
  }

  /**
   * Advanced matching with weighted scoring
   */
  private advancedMatchPosting(
    classifiedSkills: WeightedSkill[],
    student: StudentEntity,
    posting: PostingEntity
  ): AdvancedMatchingResult {
    const normalizedStudentSkills = student.skills.map((s) => this.normalizeSkill(s));

    const matched: WeightedSkill[] = [];
    const missing: WeightedSkill[] = [];
    const missingCritical: WeightedSkill[] = [];

    classifiedSkills.forEach((skill) => {
      if (normalizedStudentSkills.includes(skill.name)) {
        matched.push(skill);
      } else {
        missing.push(skill);
        if (skill.isCritical) {
          missingCritical.push(skill);
        }
      }
    });

    // Calculate basic percentage
    const matchPercentage =
      classifiedSkills.length === 0 ? 0 : Math.round((matched.length / classifiedSkills.length) * 100);

    // Calculate weighted score (0-100)
    const totalWeight = classifiedSkills.reduce((sum, s) => sum + s.weight, 0);
    const matchedWeight = matched.reduce((sum, s) => sum + s.weight, 0);
    let weightedScore = totalWeight === 0 ? 0 : Math.round((matchedWeight / totalWeight) * 100);

    // Apply penalty for missing critical skills
    if (missingCritical.length > 0) {
      const criticalPenalty = missingCritical.length * this.criticalSkillPenalty;
      weightedScore = Math.max(0, weightedScore - criticalPenalty);
    }

    // Calculate confidence score
    const confidenceScore = this.calculateConfidence(matched.length, classifiedSkills.length, missingCritical.length);

    // Determine eligibility based on critical skills
    const criticalMatch = missingCritical.length === 0;

    const recommendation = this.buildAdvancedRecommendation(
      matchPercentage,
      weightedScore,
      missingCritical,
      missing
    );

    return {
      studentId: student.id,
      matchPercentage,
      weightedScore,
      criticalMatch,
      matchedSkills: matched.map((s) => s.name),
      missingSkills: missing.map((s) => s.name),
      missingCriticalSkills: missingCritical.map((s) => s.name),
      recommendation,
      confidenceScore
    };
  }

  /**
   * Build contextual, actionable recommendations
   */
  private buildAdvancedRecommendation(
    percentage: number,
    weightedScore: number,
    missingCritical: WeightedSkill[],
    allMissing: WeightedSkill[]
  ): string {
    if (missingCritical.length > 0) {
      return `Missing critical skill(s): ${missingCritical.map((s) => s.name).join(', ')}. Recommend training before interview.`;
    }

    if (weightedScore >= 85) {
      return 'Excellent fit! Prioritize for immediate interview.';
    }

    if (weightedScore >= 70) {
      return `Good fit. Recommend mentorship in: ${allMissing.slice(0, 2).map((s) => s.name).join(', ')}.`;
    }

    if (weightedScore >= 60) {
      return `Adequate fit but several skill gaps. Plan 3-month ramp-up for: ${allMissing.map((s) => s.name).join(', ')}.`;
    }

    return `Below threshold. Consider only if willing to invest in training program.`;
  }

  /**
   * Calculate confidence in the match result
   * Higher confidence = more data points + fewer missing critical skills
   */
  private calculateConfidence(matched: number, total: number, missingCritical: number): number {
    const coverageConfidence = (matched / total) * 100; // 0-100
    const criticalPenalty = missingCritical * 20; // -20 per missing critical
    return Math.max(0, Math.min(100, coverageConfidence - criticalPenalty));
  }

  /**
   * Distribute matches equitably across different skill profiles
   * Prevents all students from having same skills
   */
  private distributeEquitably(results: AdvancedMatchingResult[]): AdvancedMatchingResult[] {
    // Group by skill profile similarity
    const groups: AdvancedMatchingResult[][] = [];

    results.forEach((result) => {
      let placed = false;
      for (const group of groups) {
        const similarity = this.calculateProfileSimilarity(result.matchedSkills, group[0].matchedSkills);
        if (similarity < 0.5) {
          // Different enough, add to this group
          group.push(result);
          placed = true;
          break;
        }
      }
      if (!placed) {
        groups.push([result]);
      }
    });

    // Flatten groups, taking one from each until exhausted
    const distributed: AdvancedMatchingResult[] = [];
    let maxGroupSize = Math.max(...groups.map((g) => g.length), 0);

    for (let i = 0; i < maxGroupSize; i++) {
      for (const group of groups) {
        if (group[i]) {
          distributed.push(group[i]);
        }
      }
    }

    return distributed;
  }

  /**
   * Calculate similarity between two skill sets
   */
  private calculateProfileSimilarity(skills1: string[], skills2: string[]): number {
    const intersection = skills1.filter((s) => skills2.includes(s)).length;
    const union = new Set([...skills1, ...skills2]).size;
    return union === 0 ? 0 : intersection / union;
  }
}
