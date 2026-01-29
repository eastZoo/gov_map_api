import { Entity, PrimaryColumn, Column } from 'typeorm';

/**
 * 자산현황목록 (세부사업 추가)
 * 엑셀 헤더(1행) 기준 컬럼 순서 그대로 정의
 */
@Entity({ name: 'asset_status_detail' })
export class AssetStatusDetail {
  @PrimaryColumn('bigint', {
    comment: '연계일련번호',
  })
  linkSerialNo: string;

  @Column('varchar', {
    length: 30,
    nullable: true,
    comment: '자산번호',
  })
  assetNo: string | null;

  @Column('varchar', {
    length: 30,
    nullable: true,
    comment: '상위자산번호',
  })
  parentAssetNo: string | null;

  @Column('varchar', {
    length: 10,
    nullable: true,
    comment: '회계기준',
  })
  accountingStandard: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '회계구분코드',
  })
  accountingDivisionCode: string | null;

  @Column('varchar', {
    length: 100,
    nullable: true,
    comment: '자산분류코드',
  })
  assetCategoryCode: string | null;

  @Column('text', {
    nullable: true,
    comment: '자산명',
  })
  assetName: string | null;

  @Column('varchar', {
    length: 200,
    nullable: true,
    comment: '세부사업명',
  })
  detailBusinessName: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '세부사업코드',
  })
  detailBusinessCode: string | null;

  @Column('varchar', {
    length: 200,
    nullable: true,
    comment: '법정동코드',
  })
  legalDongCode: string | null;

  @Column('text', {
    nullable: true,
    comment: '상세주소',
  })
  detailAddress: string | null;

  @Column('varchar', {
    length: 100,
    nullable: true,
    comment: '취득부서',
  })
  acquisitionDept: string | null;

  @Column('varchar', {
    length: 100,
    nullable: true,
    comment: '관리부서',
  })
  managementDept: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '공유재산물품구분',
  })
  publicPropertyItemType: string | null;

  @Column('date', {
    nullable: true,
    comment: '최초취득일자',
  })
  firstAcquisitionDate: Date | null;

  @Column('date', {
    nullable: true,
    comment: '취득일자',
  })
  acquisitionDate: Date | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '취득구분',
  })
  acquisitionType: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '자산현재상태코드',
  })
  assetCurrentStatusCode: string | null;

  @Column('varchar', {
    nullable: true,
    comment: '취득단가',
  })
  acquisitionUnitPrice: string | null;

  @Column('int', {
    nullable: true,
    comment: '취득수량',
  })
  acquisitionQuantity: number | null;

  @Column('varchar', {
    nullable: true,
    comment: '최초자산금액',
  })
  firstAssetAmount: string | null;

  @Column('varchar', {
    nullable: true,
    comment: '최초자산누계액',
  })
  firstAssetAccumAmount: string | null;

  @Column('varchar', {
    nullable: true,
    comment: '취득액',
  })
  acquisitionAmount: string | null;

  @Column('varchar', {
    nullable: true,
    comment: '취득누계액',
  })
  acquisitionAccumAmount: string | null;

  @Column('varchar', {
    nullable: true,
    comment: '조회시점취득누계액',
  })
  inquiryPointAcquisitionAccumAmount: string | null;

  @Column('varchar', {
    nullable: true,
    comment: '조회시점장부가액',
  })
  inquiryPointBookValue: string | null;

  @Column('text', {
    nullable: true,
    comment: '유형별구조물명',
  })
  structureNameByType: string | null;

  @Column('int', {
    nullable: true,
    comment: '내용년수',
  })
  usefulLifeYears: number | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '감가상각방법',
  })
  depreciationMethod: string | null;

  @Column('varchar', {
    nullable: true,
    comment: '감가상각누계액',
  })
  depreciationAccumAmount: string | null;

  @Column('varchar', {
    nullable: true,
    comment: '자료전환감가상각누계액',
  })
  conversionDepreciationAccumAmount: string | null;

  @Column('char', {
    length: 1,
    nullable: true,
    comment: '자본지출여부',
  })
  capitalExpenditureYn: string | null;

  @Column('char', {
    length: 1,
    nullable: true,
    comment: '리스자산여부',
  })
  leaseAssetYn: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '투자중심코드',
  })
  investmentCenterCode: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '업무영역코드',
  })
  businessAreaCode: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '연계구분',
  })
  linkageType: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '지출회계구분',
  })
  expenditureAccountingType: string | null;

  @Column('varchar', {
    length:20,
    nullable: true,
    comment: '반영여부',
  })
  appliedYn: string | null;

  @Column('text', {
    nullable: true,
    comment: '반려사유',
  })
  rejectionReason: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '전표번호',
  })
  voucherNo: string | null;

  @Column('text', {
    nullable: true,
    comment: '지출적요',
  })
  expenditureSummary: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '원인행위번호',
  })
  causeActNo: string | null;

  @Column('date', {
    nullable: true,
    comment: '지출등록일자',
  })
  expenditureRegDate: Date | null;

  @Column('date', {
    nullable: true,
    comment: '지출승인일자',
  })
  expenditureApproveDate: Date | null;

  @Column('varchar', {
    nullable: true,
    comment: '지출결의액',
  })
  expenditureResolutionAmount: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '지급명령번호',
  })
  paymentOrderNo: string | null;

  @Column('date', {
    nullable: true,
    comment: '지급명령일자',
  })
  paymentOrderDate: Date | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '재산코드',
  })
  propertyCode: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '소유구분코드',
  })
  ownershipTypeCode: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '재산용도구분코드',
  })
  propertyUseTypeCode: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '행정재산구분코드',
  })
  administrativePropertyTypeCode: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '재산관리관코드',
  })
  propertyManagerCode: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '분임관리관코드',
  })
  deputyManagerCode: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '위임관리관코드',
  })
  delegatedManagerCode: string | null;

  @Column('varchar', {
    nullable: true,
    comment: '재산가액',
  })
  propertyValue: string | null;

  @Column('date', {
    nullable: true,
    comment: '취득일',
  })
  propertyAcquisitionDate: Date | null;

  @Column('varchar', {
    nullable: true,
    comment: '취득가액',
  })
  propertyAcquisitionAmount: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '취득방법',
  })
  acquisitionMethod: string | null;

  @Column('varchar', {
    length: 100,
    nullable: true,
    comment: '취득사유',
  })
  acquisitionReason: string | null;

  @Column('int', {
    nullable: true,
    comment: '재산갯수',
  })
  propertyCount: number | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '재산면적',
  })
  propertyArea: string | null;

  @Column('text', {
    nullable: true,
    comment: '자산명(구)',
  })
  oldAssetName: string | null;

  @Column('text', {
    nullable: true,
    comment: '변경사유',
  })
  changeReason: string | null;

  @Column('varchar', {
    length: 20,
    nullable: true,
    comment: '세출내외구분',
  })
  expenditureInOutType: string | null;

  @Column('date', {
    nullable: true,
    comment: '처분일자',
  })
  disposalDate: Date | null;

  @Column('varchar', {
    nullable: true,
    comment: '처분금액',
  })
  disposalAmount: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '처분전표번호',
  })
  disposalVoucherNo: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '토지지목코드',
  })
  landLotCode: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '실지목코드',
  })
  actualLotCode: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '면적',
  })
  area: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '실면적',
  })
  actualArea: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '취득면적',
  })
  acquisitionArea: string | null;

  @Column('varchar', {
    length: 50,
    nullable: true,
    comment: '공유지분',
  })
  sharedLandShare: string | null;
}
