import {
  Body,
  Controller,
  Logger,
  Post,
  Res,
  UnauthorizedException,
  UseGuards,
  Req,
  Ip,
  Headers,
  Param,
  HttpStatus,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Response } from 'express';

import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { responseObj } from 'src/libs/util/responseObj';
import { LoginDto } from './dto/login.dto';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ResponseDto } from 'src/libs/dto/response.dto';
import { RequestWithUser } from 'src/types/requestWithUser.types';
import { AccessTokenGuard } from './guards/access-token.guard';

// 인증 관련 엔드포인트를 처리하는 컨트롤러
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // 회원가입 엔드포인트 추가
  @Post('register')
  async register(
    @Body() body: { email: string; password: string },
    @Res() res: Response,
    @Req() req: any,
  ) {
    try {
      if (!body.email || !body.password) {
        return res
          .status(HttpStatus.BAD_REQUEST)
          .json(
            responseObj.fail(
              '이메일과 비밀번호를 모두 입력해주세요.',
              HttpStatus.BAD_REQUEST,
              '필수 필드 누락',
              { path: req.url },
            ),
          );
      }

      await this.authService.register(body.email, body.password);

      // 회원가입 후 자동 로그인 처리
      const { accessToken, refreshToken } = await this.authService.login(
        body.email,
        body.password,
        '0.0.0.0',
      );

      // Refresh Token을 보안 쿠키로 설정
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7일 유효기간
      });

      // 성공 응답 반환
      return res.json(
        responseObj.success({ accessToken }, '회원가입 및 로그인 성공', {
          path: req.url,
        }),
      );
    } catch (error) {
      Logger.error('회원가입 처리 중 오류 발생:', error);

      if (error instanceof UnauthorizedException) {
        return res
          .status(HttpStatus.UNAUTHORIZED)
          .json(
            responseObj.error(
              error instanceof Error ? error : new Error(String(error)),
              HttpStatus.UNAUTHORIZED,
              { path: req.url },
            ),
          );
      }

      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json(
          responseObj.error(
            error instanceof Error ? error : new Error(String(error)),
            HttpStatus.INTERNAL_SERVER_ERROR,
            { path: req.url },
          ),
        );
    }
  }

  // 로그인 처리 엔드포인트
  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Ip() ip: string,
    @Headers('x-forwarded-for') forwardedFor: string,
    @Res() res: Response,
    @Req() req: any,
  ) {
    try {
      if (!loginDto.email || !loginDto.password) {
        return res
          .status(HttpStatus.BAD_REQUEST)
          .json(
            responseObj.fail(
              '이메일과 비밀번호를 모두 입력해주세요.',
              HttpStatus.BAD_REQUEST,
              '필수 필드 누락',
              { path: req.url },
            ),
          );
      }

      // 클라이언트 IP 주소 추출
      const clientIp = forwardedFor ? forwardedFor.split(',')[0].trim() : ip;

      // 로그인 처리
      const { accessToken, refreshToken, payload, logId } =
        await this.authService.login(
          loginDto.email,
          loginDto.password,
          clientIp,
        );

      // Refresh Token을 보안 쿠키로 설정
      res.cookie(process.env.REFRESH_TOKEN_NAME, refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        maxAge: Number(process.env.JWT_REFRESH_EXPIRES), // 5분 유효기간
      });

      // 성공 응답 반환
      return res.json(
        responseObj.success(
          { accessToken, user: payload, logId },
          '로그인 성공',
          { path: req.url },
        ),
      );
    } catch (error) {
      Logger.error('로그인 실패:', error);

      if (error instanceof UnauthorizedException) {
        return res
          .status(HttpStatus.UNAUTHORIZED)
          .json(
            responseObj.fail(
              '이메일 또는 비밀번호가 올바르지 않습니다.',
              HttpStatus.UNAUTHORIZED,
              '인증 실패',
              { path: req.url },
            ),
          );
      }

      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json(
          responseObj.error(
            error instanceof Error ? error : new Error(String(error)),
            HttpStatus.INTERNAL_SERVER_ERROR,
            { path: req.url },
          ),
        );
    }
  }

  @ApiOperation({ summary: '로그아웃 ✅' })
  @ApiResponse({
    status: 200,
    type: ResponseDto,
  })
  @UseGuards(AccessTokenGuard)
  @Post('logout/:logId')
  async logout(
    @Param('logId') logId: string,
    @Res() res: Response,
    @Req() req: RequestWithUser,
  ) {
    try {
      const userId = req.user.id;
      const result = await this.authService.logout(+logId, res, userId);

      return res.json(
        responseObj.success(result, '로그아웃 성공', { path: req.url }),
      );
    } catch (error) {
      Logger.error('로그아웃 처리 중 오류 발생:', error);

      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json(
          responseObj.error(
            error instanceof Error ? error : new Error(String(error)),
            HttpStatus.INTERNAL_SERVER_ERROR,
            { path: req.url },
          ),
        );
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
        return res
          .status(HttpStatus.UNAUTHORIZED)
          .json(
            responseObj.fail(
              '리프레시 토큰이 없습니다.',
              HttpStatus.UNAUTHORIZED,
              '토큰 누락',
              { path: req.url },
            ),
          );
      }

      if (!user?.userId) {
        return res
          .status(HttpStatus.UNAUTHORIZED)
          .json(
            responseObj.fail(
              '유효하지 않은 사용자 정보입니다.',
              HttpStatus.UNAUTHORIZED,
              '사용자 정보 오류',
              { path: req.url },
            ),
          );
      }

      const newAccessToken = await this.authService.refreshToken(
        user.id,
        refreshToken,
      );

      Logger.log('엑세스토큰 재발급');

      return res.json(
        responseObj.success({ accessToken: newAccessToken }, '토큰 갱신 성공', {
          path: req.url,
        }),
      );
    } catch (error) {
      Logger.error('토큰 갱신 중 오류 발생:', error);

      if (error instanceof UnauthorizedException) {
        return res
          .status(HttpStatus.UNAUTHORIZED)
          .json(
            responseObj.error(
              error instanceof Error ? error : new Error(String(error)),
              HttpStatus.UNAUTHORIZED,
              { path: req.url },
            ),
          );
      }

      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json(
          responseObj.error(
            error instanceof Error ? error : new Error(String(error)),
            HttpStatus.INTERNAL_SERVER_ERROR,
            { path: req.url },
          ),
        );
    }
  }
}
