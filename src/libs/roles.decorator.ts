import { SetMetadata } from '@nestjs/common';

export type RoleAction = 'active' | 'read' | 'insert' | 'update' | 'delete';

export interface RoleConfig {
  menuName: string;
  action: RoleAction;
}

export const Roles = (...roles: RoleConfig[]) => SetMetadata('role', roles);
