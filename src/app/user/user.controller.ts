import { Controller, Get, UseGuards } from '@nestjs/common';
import { AccessTokenGuard } from 'src/auth/guards/access-token.guard';
import { ApiResponse, responseObj } from 'src/libs/util/responseObj';

@Controller('user')
export class UserController {
  constructor() {}

  @UseGuards(AccessTokenGuard)
  @Get('test')
  async testAuth(): Promise<ApiResponse<{ message: string }>> {
    return responseObj.success({ message: '인증된 사용자입니다!' });
  }
}
