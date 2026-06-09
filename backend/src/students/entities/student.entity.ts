export class StudentEntity {
  id!: string;
  name!: string;
  skills!: string[];
  createdAt!: string;

  constructor(data: Partial<StudentEntity>) {
    Object.assign(this, {
      createdAt: new Date().toISOString(),
      ...data
    });
  }
}
