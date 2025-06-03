import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';

@Injectable()
export class RoleService {
  constructor(private readonly entityManager: EntityManager) {}

  async userGroupMenuPermissions(mbrUserGroup: string, menuName: string) {
    const query = `
      SELECT 
        pms_menu_active, 
        pms_menu_insert, 
        pms_menu_update, 
        pms_menu_delete, 
        pms_menu_read 
      FROM 
        permissions
      WHERE 
        pms_menu_name = $1
      AND 
        pms_group = $2
      LIMIT 1
    `;

    const result = await this.entityManager.query(query, [
      menuName,
      mbrUserGroup,
    ]);

    if (result.length === 0) {
      return null;
    }

    return result[0];
  }
}
