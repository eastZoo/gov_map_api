import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AssetStatusDetail } from 'src/entities/asset-status-detail.entity';
import { SearchAssetStatusDetailDto } from './dto/search-asset-status-detail.dto';

@Injectable()
export class AssetStatusDetailService {
  constructor(
    @InjectRepository(AssetStatusDetail)
    private readonly assetStatusDetailRepository: Repository<AssetStatusDetail>,
  ) {}

  /**
   * 자산현황목록 검색
   * @param searchDto 검색 조건
   * @returns AssetStatusDetail[]
   */
  async search(searchDto: SearchAssetStatusDetailDto): Promise<AssetStatusDetail[]> {
    const queryBuilder = this.assetStatusDetailRepository.createQueryBuilder('asset');

    // 재산용도구분코드 필터
    if (searchDto.propertyUseType && searchDto.propertyUseType !== 'all') {
      if (searchDto.propertyUseType === 'admin') {
        queryBuilder.andWhere('asset.propertyUseTypeCode LIKE :adminPattern', {
          adminPattern: '%행정%',
        });
      } else if (searchDto.propertyUseType === 'nomal') {
        queryBuilder.andWhere('asset.propertyUseTypeCode LIKE :normalPattern', {
          normalPattern: '%일반%',
        });
      }
    }

    // 회계기준 필터 (시작 연도 ~ 종료 연도)
    if (searchDto.startAccountingStandard) {
      queryBuilder.andWhere('asset.accountingStandard >= :startYear', {
        startYear: searchDto.startAccountingStandard,
      });
    }
    if (searchDto.endAccountingStandard) {
      queryBuilder.andWhere('asset.accountingStandard <= :endYear', {
        endYear: searchDto.endAccountingStandard,
      });
    }

    // 세부사업명 LIKE 검색
    if (searchDto.detailBusinessName) {
      queryBuilder.andWhere('asset.detailBusinessName LIKE :detailBusinessName', {
        detailBusinessName: `%${searchDto.detailBusinessName}%`,
      });
    }

    // 관리부서 LIKE 검색
    if (searchDto.managementDept) {
      queryBuilder.andWhere('asset.managementDept LIKE :managementDept', {
        managementDept: `%${searchDto.managementDept}%`,
      });
    }

    // 취득부서 LIKE 검색
    if (searchDto.acquisitionDept) {
      queryBuilder.andWhere('asset.acquisitionDept LIKE :acquisitionDept', {
        acquisitionDept: `%${searchDto.acquisitionDept}%`,
      });
    }

    return queryBuilder.getMany();
  }
}
