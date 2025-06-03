import { ApiProperty } from '@nestjs/swagger';

export class CreatePermissionDto {
  @ApiProperty({ description: '권한그룹' })
  pmsGroup: string;

  @ApiProperty({ description: '메뉴' })
  pmsMenuName: string;

  @ApiProperty({ description: '사용여부', nullable: true })
  pmsMenuActive?: number;

  @ApiProperty({ description: '작성/등록', nullable: true })
  pmsMenuInsert?: number;

  @ApiProperty({ description: '편집', nullable: true })
  pmsMenuUpdate?: number;

  @ApiProperty({ description: '삭제', nullable: true })
  pmsMenuDelete?: number;

  @ApiProperty({ description: '읽기', nullable: true })
  pmsMenuRead?: number;
}
