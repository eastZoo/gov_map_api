import { HttpStatus } from '@nestjs/common';

// 기본 메타데이터 인터페이스
interface ResponseMetadata {
  timestamp: string;
  path?: string;
  version?: string;
  requestId?: string;
}

// 성공 응답 인터페이스
interface SuccessResponse<T = any> {
  success: true;
  message: string;
  data: T;
  metadata: ResponseMetadata;
}

// 실패 응답 인터페이스
interface FailResponse {
  success: false;
  message: string;
  statusCode: HttpStatus;
  error?: string;
  metadata: ResponseMetadata;
}

// 응답 타입 유니온
export type ApiResponse<T = any> = SuccessResponse<T> | FailResponse;

// responseObj의 타입 정의
export interface ResponseObjType {
  success: <T = any>(
    data?: T,
    message?: string,
    metadata?: Partial<ResponseMetadata>,
  ) => SuccessResponse<T>;
  fail: (
    message?: string,
    statusCode?: HttpStatus,
    error?: string,
    metadata?: Partial<ResponseMetadata>,
  ) => FailResponse;
  error: (
    error: Error,
    statusCode?: HttpStatus,
    metadata?: Partial<ResponseMetadata>,
  ) => FailResponse;
}

// 기본 메타데이터 생성 함수
const createDefaultMetadata = (): ResponseMetadata => ({
  timestamp: new Date().toISOString(),
  version: process.env.API_VERSION || '1.0.0',
});

// 메타데이터 병합 함수
const mergeMetadata = (
  customMetadata?: Partial<ResponseMetadata>,
): ResponseMetadata => ({
  ...createDefaultMetadata(),
  ...customMetadata,
});

export const responseObj: ResponseObjType = {
  success: <T = any>(
    data: T = {} as T,
    message: string = '요청이 성공적으로 처리되었습니다.',
    metadata?: Partial<ResponseMetadata>,
  ): SuccessResponse<T> => {
    return {
      success: true,
      message,
      data,
      metadata: mergeMetadata(metadata),
    };
  },

  fail: (
    message: string = '요청 처리 중 오류가 발생했습니다.',
    statusCode: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    error?: string,
    metadata?: Partial<ResponseMetadata>,
  ): FailResponse => {
    return {
      success: false,
      message,
      statusCode,
      error,
      metadata: mergeMetadata(metadata),
    };
  },

  error: (
    error: Error,
    statusCode: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    metadata?: Partial<ResponseMetadata>,
  ): FailResponse => {
    return {
      success: false,
      message: error.message || '알 수 없는 오류가 발생했습니다.',
      statusCode,
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      metadata: mergeMetadata(metadata),
    };
  },
};

// 유틸리티 함수들
export const responseUtils = {
  // 페이지네이션 메타데이터 생성
  createPaginationMetadata: (page: number, limit: number, total: number) => ({
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  }),

  // 정렬 메타데이터 생성
  createSortMetadata: (sortBy: string, sortOrder: 'ASC' | 'DESC') => ({
    sort: {
      by: sortBy,
      order: sortOrder,
    },
  }),

  // 필터 메타데이터 생성
  createFilterMetadata: (filters: Record<string, any>) => ({
    filters,
  }),
};

// 타입 가드 함수들
export const isSuccessResponse = <T>(
  response: ApiResponse<T>,
): response is SuccessResponse<T> => {
  return response.success === true;
};

export const isFailResponse = <T>(
  response: ApiResponse<T>,
): response is FailResponse => {
  return response.success === false;
};
