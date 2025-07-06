# ResponseObj 사용법 가이드

## 📋 개요

`responseObj`는 NestJS 애플리케이션에서 일관된 API 응답 형식을 제공하는 유틸리티입니다. 성공/실패 케이스를 명확히 구분하고, 메타데이터를 포함한 구조화된 응답을 생성합니다.

- 대부분의 경우 아래와 같이 사용합니다
```tsx
// 사용자 정의 메시지
return responseObj.success(userData, '사용자 조회 성공');

// 사용자 정의 실패 응답
return responseObj.fail('사용자를 찾을 수 없습니다.', HttpStatus.NOT_FOUND);

// 에러 정보 포함
return responseObj.fail(
  '유효성 검사 실패',
  HttpStatus.BAD_REQUEST,
  'email 필드가 필요합니다.',
);
```
## 🏗️ 응답 구조

### 성공 응답

```typescript
{
  success: true,
  message: string,
  data: T,
  metadata: {
    timestamp: string,
    path?: string,
    version?: string,
    requestId?: string
  }
}
```

### 실패 응답

```typescript
{
  success: false,
  message: string,
  statusCode: HttpStatus,
  error?: string,
  metadata: {
    timestamp: string,
    path?: string,
    version?: string,
    requestId?: string
  }
}
```

## 🚀 기본 사용법

### 1. 성공 응답 생성

```typescript
import { responseObj } from 'src/libs/util/responseObj';

// 기본 성공 응답
return responseObj.success(data, '요청이 성공적으로 처리되었습니다.');

// 사용자 정의 메시지
return responseObj.success(userData, '사용자 조회 성공');

// 메타데이터 포함
return responseObj.success(userData, '사용자 조회 성공', {
  path: '/api/users',
  requestId: req.id,
});
```

### 2. 실패 응답 생성

```typescript
import { responseObj } from 'src/libs/util/responseObj';
import { HttpStatus } from '@nestjs/common';

// 기본 실패 응답
return responseObj.fail('요청 처리 중 오류가 발생했습니다.');

// 사용자 정의 실패 응답
return responseObj.fail('사용자를 찾을 수 없습니다.', HttpStatus.NOT_FOUND);

// 에러 정보 포함
return responseObj.fail(
  '유효성 검사 실패',
  HttpStatus.BAD_REQUEST,
  'email 필드가 필요합니다.',
);
```

### 3. Error 객체 처리

```typescript
import { responseObj } from 'src/libs/util/responseObj';

try {
  // 비즈니스 로직
  const result = await someService.process();
  return responseObj.success(result, '처리 완료');
} catch (error) {
  // Error 객체를 직접 전달
  return responseObj.error(error, HttpStatus.INTERNAL_SERVER_ERROR);
}
```

## 📊 고급 사용법

### 1. 페이지네이션 응답

```typescript
import { responseObj, responseUtils } from 'src/libs/util/responseObj';

@Get('users')
async getUsers(
  @Query('page') page: number = 1,
  @Query('limit') limit: number = 10
) {
  const [users, total] = await this.userService.findAndCount({
    skip: (page - 1) * limit,
    take: limit
  });

  const paginationMeta = responseUtils.createPaginationMetadata(page, limit, total);

  return responseObj.success(
    users,
    '사용자 목록 조회 성공',
    paginationMeta
  );
}
```

### 2. 정렬 메타데이터

```typescript
import { responseObj, responseUtils } from 'src/libs/util/responseObj';

@Get('products')
async getProducts(
  @Query('sortBy') sortBy: string = 'createdAt',
  @Query('sortOrder') sortOrder: 'ASC' | 'DESC' = 'DESC'
) {
  const products = await this.productService.findAll(sortBy, sortOrder);

  const sortMeta = responseUtils.createSortMetadata(sortBy, sortOrder);

  return responseObj.success(
    products,
    '상품 목록 조회 성공',
    sortMeta
  );
}
```

### 3. 필터 메타데이터

```typescript
import { responseObj, responseUtils } from 'src/libs/util/responseObj';

@Get('orders')
async getOrders(@Query() filters: OrderFilterDto) {
  const orders = await this.orderService.findByFilters(filters);

  const filterMeta = responseUtils.createFilterMetadata(filters);

  return responseObj.success(
    orders,
    '주문 목록 조회 성공',
    filterMeta
  );
}
```

### 4. 복합 메타데이터

```typescript
import { responseObj, responseUtils } from 'src/libs/util/responseObj';

@Get('reports')
async getReports(
  @Query('page') page: number = 1,
  @Query('limit') limit: number = 20,
  @Query('category') category: string,
  @Req() req: Request
) {
  const [reports, total] = await this.reportService.findWithPagination({
    page,
    limit,
    category
  });

  const metadata = {
    ...responseUtils.createPaginationMetadata(page, limit, total),
    ...responseUtils.createFilterMetadata({ category }),
    path: req.url,
    requestId: req.id
  };

  return responseObj.success(
    reports,
    '리포트 조회 성공',
    metadata
  );
}
```

## 🔍 타입 가드 사용법

```typescript
import { isSuccessResponse, isFailResponse } from 'src/libs/util/responseObj';

// 응답 타입 체크
const response = await someApiCall();

if (isSuccessResponse(response)) {
  // response.data에 안전하게 접근 가능
  console.log(response.data);
  console.log(response.metadata.timestamp);
} else {
  // response.error에 안전하게 접근 가능
  console.log(response.error);
  console.log(response.statusCode);
}
```

## 🛠️ 컨트롤러에서의 실제 사용 예시

```typescript
import { Controller, Get, Post, Body, Param, HttpStatus } from '@nestjs/common';
import { responseObj } from 'src/libs/util/responseObj';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  async findAll() {
    try {
      const users = await this.userService.findAll();
      return responseObj.success(users, '사용자 목록 조회 성공');
    } catch (error) {
      return responseObj.error(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    try {
      const user = await this.userService.findOne(+id);

      if (!user) {
        return responseObj.fail(
          '사용자를 찾을 수 없습니다.',
          HttpStatus.NOT_FOUND,
        );
      }

      return responseObj.success(user, '사용자 조회 성공');
    } catch (error) {
      return responseObj.error(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post()
  async create(@Body() createUserDto: CreateUserDto) {
    try {
      const user = await this.userService.create(createUserDto);
      return responseObj.success(user, '사용자 생성 성공');
    } catch (error) {
      if (error.code === 'DUPLICATE_EMAIL') {
        return responseObj.fail(
          '이미 존재하는 이메일입니다.',
          HttpStatus.CONFLICT,
          error.message,
        );
      }
      return responseObj.error(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
```

## 🔧 인터셉터와 함께 사용

```typescript
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { responseObj } from 'src/libs/util/responseObj';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();

    return next.handle().pipe(
      map((data) => {
        // 이미 responseObj 형식인 경우 그대로 반환
        if (data && typeof data === 'object' && 'success' in data) {
          return data;
        }

        // 일반 데이터를 responseObj 형식으로 변환
        return responseObj.success(data, '요청이 성공적으로 처리되었습니다.', {
          path: request.url,
          requestId: request.id,
        });
      }),
    );
  }
}
```

## 📝 모범 사례

### 1. 일관된 메시지 사용

```typescript
// 좋은 예
return responseObj.success(data, '사용자 조회 성공');
return responseObj.fail('사용자를 찾을 수 없습니다.', HttpStatus.NOT_FOUND);

// 피해야 할 예
return responseObj.success(data, 'OK');
return responseObj.fail('Error', HttpStatus.BAD_REQUEST);
```

### 2. 적절한 HTTP 상태 코드 사용

```typescript
// 성공
return responseObj.success(data, '생성 성공'); // 200

// 클라이언트 오류
return responseObj.fail('잘못된 요청', HttpStatus.BAD_REQUEST); // 400
return responseObj.fail('인증 실패', HttpStatus.UNAUTHORIZED); // 401
return responseObj.fail('권한 없음', HttpStatus.FORBIDDEN); // 403
return responseObj.fail('리소스 없음', HttpStatus.NOT_FOUND); // 404

// 서버 오류
return responseObj.error(error, HttpStatus.INTERNAL_SERVER_ERROR); // 500
```

### 3. 메타데이터 활용

```typescript
// 디버깅을 위한 메타데이터 포함
return responseObj.success(data, '처리 완료', {
  path: req.url,
  requestId: req.id,
  processingTime: `${Date.now() - startTime}ms`,
});
```

## 🚨 주의사항

1. **환경별 에러 정보**: `error()` 메서드는 개발 환경에서만 스택 트레이스를 노출합니다.
2. **메타데이터 크기**: 과도한 메타데이터는 응답 크기를 증가시킬 수 있습니다.
3. **타입 안전성**: 제네릭 타입을 활용하여 타입 안전성을 보장하세요.
4. **일관성**: 프로젝트 전체에서 동일한 응답 형식을 사용하세요.

## 🔄 마이그레이션 가이드

기존 코드에서 새로운 `responseObj`로 마이그레이션하는 방법:

```typescript
// 기존 코드
return res.json({ success: true, data: result, message: 'OK' });

// 새로운 코드
return responseObj.success(result, '처리 완료');
```

```typescript
// 기존 코드
return res.status(400).json({ success: false, message: 'Error' });

// 새로운 코드
return responseObj.fail('오류 발생', HttpStatus.BAD_REQUEST);
```

이 가이드를 참고하여 일관되고 안전한 API 응답을 구현하세요!
