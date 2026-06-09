import { Injectable } from '@nestjs/common';
import { StudentEntity } from './entities/student.entity';

@Injectable()
export class StudentsService {
  private students: StudentEntity[] = [
    new StudentEntity({ id: 'student-1', name: 'Ananya', skills: ['JavaScript', 'TypeScript', 'SQL'] }),
    new StudentEntity({ id: 'student-2', name: 'Ravi', skills: ['Python', 'Django', 'Data Analysis'] }),
    new StudentEntity({ id: 'student-3', name: 'Sara', skills: ['React', 'NestJS', 'PostgreSQL'] })
  ];

  findAll(): StudentEntity[] {
    return [...this.students];
  }

  findById(studentId: string): StudentEntity | undefined {
    return this.students.find((student) => student.id === studentId);
  }
}
