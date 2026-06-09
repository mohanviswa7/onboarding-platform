import { PostingStatus } from '../../common/enums/posting-status.enum';

export class PostingEntity {
  id!: string;
  title!: string;
  description!: string;
  requiredSkills!: string[];
  recruiterId!: string;
  status!: PostingStatus;
  eligibleStudentIds!: string[];
  distributedAt?: string;
  createdAt!: string;
  updatedAt!: string;

  constructor(data: Partial<PostingEntity>) {
    Object.assign(this, {
      status: PostingStatus.Draft,
      eligibleStudentIds: [],
      distributedAt: undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...data
    });
  }
}
