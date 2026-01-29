import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class SearchAssetStatusDetailDto {
  @ApiPropertyOptional({
    description: '재산용도구분코드 (all: 전체, admin: 행정, nomal: 일반)',
    example: 'all',
  })
  @IsOptional()
  @IsString()
  propertyUseType?: string;

  @ApiPropertyOptional({
    description: '회계기준 (시작 연도)',
    example: '2026',
  })
  @IsOptional()
  @IsString()
  startAccountingStandard?: string;

  @ApiPropertyOptional({
    description: '회계기준 (종료 연도)',
    example: '2026',
  })
  @IsOptional()
  @IsString()
  endAccountingStandard?: string;

  @ApiPropertyOptional({
    description: '세부사업명 (LIKE 검색)',
    example: '사업명',
  })
  @IsOptional()
  @IsString()
  detailBusinessName?: string;

  @ApiPropertyOptional({
    description: '관리부서 (LIKE 검색)',
    example: '관리부서',
  })
  @IsOptional()
  @IsString()
  managementDept?: string;

  @ApiPropertyOptional({
    description: '취득부서 (LIKE 검색)',
    example: '취득부서',
  })
  @IsOptional()
  @IsString()
  acquisitionDept?: string;
}
