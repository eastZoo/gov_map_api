import { Body, Controller, Get, Put, Request, UseGuards } from '@nestjs/common';
import { PermissionService } from './permission.service';
import { AccessTokenGuard } from 'src/auth/guards/access-token.guard';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Permission } from 'src/entities/permission.entity';
import { Roles } from 'src/libs/decorator/roles.decorator';
import { MenuNames } from 'src/libs/menu-names';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UpdatePermissionDto } from './dto/update-permission.dto';

@Controller('permission')
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Roles({ menuName: MenuNames.AUTH_MANAGEMENT, action: 'read' })
  @UseGuards(AccessTokenGuard, RolesGuard)
  @ApiOperation({ summary: '권한 목록 조회 ' })
  @ApiResponse({
    status: 200,
    type: [Permission],
  })
  @Get()
  permissions() {
    return this.permissionService.permissions();
  }

  @UseGuards(AccessTokenGuard)
  @ApiOperation({ summary: '그룹으로 권한 목록 조회 ' })
  @ApiResponse({
    status: 200,
    type: [Permission],
  })
  @Get('group')
  permissionsByGroup(@Request() req: any) {
    const { user } = req;
    return this.permissionService.permissionsByGroup(user?.mbrUserGroup);
  }

  @Roles({ menuName: MenuNames.AUTH_MANAGEMENT, action: 'update' })
  @UseGuards(AccessTokenGuard, RolesGuard)
  @ApiOperation({ summary: '권한 목록 수정 ' })
  @ApiResponse({
    status: 200,
  })
  @Put('list')
  updatePermissionList(@Body() updatePermissionDto: UpdatePermissionDto[]) {
    return this.permissionService.updatePermissionList(updatePermissionDto);
  }
}
