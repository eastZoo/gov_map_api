import {
  Body,
  Controller,
  Logger,
  Post,
  Res,
  UnauthorizedException,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Response } from 'express';

import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { responseObj } from 'src/libs/util/responseObj';

// 인증 관련 엔드포인트를 처리하는 컨트롤러
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // 회원가입 엔드포인트 추가
  @Post('register')
  async register(
    @Body() body: { email: string; password: string },
    @Res() res: Response,
  ) {
    try {
      if (!body.email || !body.password) {
        throw new UnauthorizedException(
          '이메일과 비밀번호를 모두 입력해주세요.',
        );
      }

      await this.authService.register(body.email, body.password);

      // 회원가입 후 자동 로그인 처리
      const { accessToken, refreshToken } = await this.authService.login(
        body.email,
        body.password,
      );

      // Refresh Token을 보안 쿠키로 설정
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7일 유효기간
      });

      // Access Token만 응답 본문에 포함하여 반환
      res.send({ accessToken });
    } catch (error) {
      console.log(error);
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('회원가입 처리 중 오류가 발생했습니다.');
    }
  }

  // 로그인 처리 엔드포인트
  @Post('login')
  async login(
    @Body() body: { email: string; password: string },
    @Res() res: Response,
  ) {
    try {
      if (!body.email || !body.password) {
        return res
          .status(400)
          .json(responseObj.fail('이메일과 비밀번호를 모두 입력해주세요.'));
      }

      const { accessToken, refreshToken, payload } =
        await this.authService.login(body.email, body.password);

      // Refresh Token을 보안 쿠키로 설정
      res.cookie(process.env.REFRESH_TOKEN_NAME, refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        maxAge: Number(process.env.JWT_REFRESH_EXPIRES), // 5분 유효기간
      });

      // 성공 응답 반환
      return res.json(
        responseObj.success({ accessToken, user: payload }, '로그인 성공'),
      );
    } catch (error) {
      console.error('🚨 로그인 실패:', error);

      if (error instanceof UnauthorizedException) {
        return res
          .status(401)
          .json(responseObj.fail('이메일 또는 비밀번호가 올바르지 않습니다.'));
      }

      return res
        .status(500)
        .json(responseObj.fail('로그인 처리 중 오류가 발생했습니다.'));
    }
  }

  /**
   * 리프레시 토큰 재발급
   * @param req
   * @param res
   */
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  async refresh(@Req() req: any, @Res() res: Response) {
    try {
      // Guard에서 검증된 사용자 정보 사용
      const user = req.user;
      const refreshToken = req.cookies[process.env.REFRESH_TOKEN_NAME];

      if (!refreshToken) {
        throw new UnauthorizedException('리프레시 토큰이 없습니다.');
      }

      if (!user?.userId) {
        throw new UnauthorizedException('유효하지 않은 사용자 정보입니다.');
      }

      const newAccessToken = await this.authService.refreshToken(
        user.id,
        refreshToken,
      );

      Logger.log('엑세스토큰 재발급');
      res.send({ accessToken: newAccessToken });
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('토큰 갱신 중 오류가 발생했습니다.');
    }
  }
}
