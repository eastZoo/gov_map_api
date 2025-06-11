import { Request } from 'express';
import { Users } from 'src/entities/users.entity';

// 유저 그룹 타입 (추가 예정)
export type UserGroupType = 'Admin' | 'User';

export interface RequestWithUser extends Request {
  user: {
    id: Users['id']; // Users 엔티티의 id 타입을 가져옴
    email: string;
    userGroup?: UserGroupType; // UserGroupType을 사용하여 타입 제한
  };
}
