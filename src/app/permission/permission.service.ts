import { HttpStatus, HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Permission } from 'src/entities/permission.entity';
import { Repository } from 'typeorm';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { ResponseDto } from 'src/libs/dto/response.dto';

@Injectable()
export class PermissionService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  /**
   * 그룹으로 권한 목록 조회
   * @param userGroup
   * @returns {Permission[]}
   */
  permissionsByGroup(userGroup: string): Promise<Permission[]> {
    console.log('userGroup', userGroup);
    return this.permissionRepository.find({
      where: { pmsGroup: userGroup },
    });
  }

  /**
   * 권한 목록 조회
   * @returns {Permission[]}
   */
  permissions(): Promise<Permission[]> {
    return this.permissionRepository.find({ order: { pmsId: 'ASC' } });
  }

  /**
   * 권한 목록 수정
   * @param updatePermissionListDto
   * @returns {ResponseDto<Permission[]>}
   */
  async updatePermissionList(
    updatePermissionListDto: UpdatePermissionDto[],
  ): Promise<ResponseDto<Permission[]>> {
    try {
      const result = await this.permissionRepository.save(
        updatePermissionListDto,
      );

      return { success: true, data: result };
    } catch (error) {
      throw new HttpException(
        '데이터 등록 에러',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
