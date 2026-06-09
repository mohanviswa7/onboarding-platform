import { Injectable } from '@nestjs/common';
import { PostingEntity } from '../postings/entities/posting.entity';
import { StudentEntity } from '../students/entities/student.entity';

export interface MatchingResult {
  studentId: string;
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
  recommendation: string;
}

@Injectable()
export class MatchingService {
  private readonly eligibilityThreshold = 60;

  matchStudentToPosting(studentId: string, studentSkills: string[], posting: PostingEntity): MatchingResult {
    return this.matchPosting(posting.requiredSkills, studentSkills, studentId);
  }

  matchStudentsForPosting(posting: PostingEntity, students: StudentEntity[]): MatchingResult[] {
    return students
      .map((student) => this.matchPosting(posting.requiredSkills, student.skills, student.id))
      .filter((result) => result.matchPercentage >= this.eligibilityThreshold);
  }

  private matchPosting(requiredSkills: string[], studentSkills: string[], studentId: string): MatchingResult {
    const normalizedStudentSkills = studentSkills.map((skill) => skill.toLowerCase().trim());
    const matchedSkills = requiredSkills.filter((skill) => normalizedStudentSkills.includes(skill.toLowerCase().trim()));
    const missingSkills = requiredSkills.filter((skill) => !normalizedStudentSkills.includes(skill.toLowerCase().trim()));
    const matchPercentage = requiredSkills.length === 0 ? 0 : Math.round((matchedSkills.length / requiredSkills.length) * 100);
    const recommendation = this.buildRecommendation(matchPercentage, missingSkills);

    return {
      studentId,
      matchPercentage,
      matchedSkills,
      missingSkills,
      recommendation
    };
  }

  private buildRecommendation(matchPercentage: number, missingSkills: string[]): string {
    if (matchPercentage >= 80) {
      return 'Strong fit. Advance this student to interview planning.';
    }
    if (matchPercentage >= 50) {
      return `Develop ${missingSkills.length} skill(s) and re-evaluate candidate fit.`;
    }
    return `Recommend training in: ${missingSkills.join(', ')}.`;
  }
}
