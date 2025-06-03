import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RoleService } from 'src/app/role/role.service';
import { RoleConfig } from 'src/libs/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector, private roleService: RoleService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.get<RoleConfig[]>(
      'role',
      context.getHandler(),
    );
    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const mbrUserGroup = request?.user?.userGroup;

    console.log('mbrUserGroup', request?.user);

    // 모든 역할에 대해 권한 확인
    for (const role of requiredRoles) {
      const { menuName, action } = role;
      const permissions = await this.roleService.userGroupMenuPermissions(
        mbrUserGroup,
        menuName,
      );

      Logger.log('menuName', menuName);
      Logger.log('action', action);

      console.log('permissions', permissions);

      if (!permissions) {
        throw new ForbiddenException('Permissions not found');
      }

      if (!this.hasPermission(permissions, action)) {
        throw new ForbiddenException(`해당 메뉴의 ${action} 권한이 없습니다.`);
      }
    }

    return true;
  }

  private hasPermission(permissions: any, action: string): boolean {
    switch (action) {
      case 'active':
        return permissions.pms_menu_active === 1;
      case 'read':
        return permissions.pms_menu_read === 1;
      case 'insert':
        return permissions.pms_menu_insert === 1;
      case 'update':
        return permissions.pms_menu_update === 1;
      case 'delete':
        return permissions.pms_menu_delete === 1;
      default:
        return false;
    }
  }
}
