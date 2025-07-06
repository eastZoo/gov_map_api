// 필요한 의존성 모듈 가져오기
import {
  HttpException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { UserService } from '../app/user/user.service';
import * as bcrypt from 'bcryptjs';
import { Users } from 'src/entities/users.entity';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import { LoginLog } from 'src/entities/login-log.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import * as dayjs from 'dayjs';
import { secondsToTime } from 'src/libs/util/converter';
import { Response } from 'express';
import { responseObj } from 'src/libs/util/responseObj';

export type Payload = {
  id: number;
  email: string;
  userGroup: string;
};

// Injectable 데코레이터를 사용하여 이 클래스가 NestJS의 의존성 주입 시스템에서 사용될 수 있음을 표시
@Injectable()
export class AuthService {
  // UserService와 JwtService를 주입받는 생성자
  constructor(
    private readonly configService: ConfigService,
    private userService: UserService,
    @InjectRepository(LoginLog)
    private readonly loginLogRepository: Repository<LoginLog>,
  ) {}

  // 로그인 처리를 위한 메서드
  async login(
    email: string,
    password: string,
    clientIp?: string,
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    payload: Payload;
    logId: number;
  }> {
    // 이메일로 사용자 찾기
    const user = await this.userService.findByEmail(email);
    // 사용자가 없거나 비밀번호가 일치하지 않으면 예외 발생
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // 토큰 페이로드 생성
    const payload = {
      id: user.id,
      email: user.email,
      userGroup: user.userGroup,
    };

    // Access Token 생성 (15분 유효)
    const accessToken = this.createAccessToken(payload);
    // Refresh Token 생성 (7일 유효)
    const refreshToken = this.createRefreshToken(payload);

    const loginLog = await this.loginLogRepository.insert({
      logUserId: user.email,
      logLoginTime: new Date(),
      logLoginIp: clientIp,
    });

    console.log('loginLog', loginLog);

    const logId = loginLog.identifiers[0].logId;

    // 생성된 Refresh Token을 데이터베이스에 저장
    await this.userService.updateRefreshToken(user.id, refreshToken);

    // 생성된 토큰들 반환
    return { accessToken, refreshToken, payload, logId };
  }

  /**
   * 로그아웃
   * @param logId
   * @returns {ResponseDto}
   */
  async logout(logId: number, res?: Response, userId?: number) {
    try {
      const logLogin = await this.loginLogRepository.findOne({
        where: { logId },
      });

      const logoutTime = dayjs(new Date());
      const loginTime = dayjs(logLogin.logLoginTime);
      const diff = logoutTime.diff(loginTime) / 1000;

      // 로그아웃 시 리프레시 토큰 삭제
      if (userId) {
        await this.userService.updateRefreshToken(userId, '');
      }

      // 로그아웃 시간 계산 및 로그 업데이트
      await this.loginLogRepository.update(
        {
          logId: logId,
        },
        {
          logLogoutTime: new Date(),
          logLoginTotalTime: secondsToTime(diff),
        },
      );

      // Refresh Token을 보안 쿠키로 설정
      res.cookie(process.env.REFRESH_TOKEN_NAME, '', {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        maxAge: 0,
      });

      // 성공 응답 반환
      return res.json(responseObj.success({ logId }, '로그아웃 성공'));
    } catch (e) {
      throw new HttpException('서버요청 에러!!', 500);
    }
  }

  // Refresh Token을 사용하여 새로운 Access Token을 발급하는 메서드
  async refreshToken(userId: number, refreshToken: string): Promise<string> {
    try {
      Logger.log('refreshToken', refreshToken);

      // Refresh Token 유효성 검사
      const isValid = await this.userService.validateRefreshToken(
        userId,
        refreshToken,
      );

      console.log('isValid', isValid);
      if (!isValid) {
        throw new UnauthorizedException('유효하지 않은 리프레시 토큰입니다.');
      }

      // 사용자 정보 조회
      const user = await this.userService.findById(userId);
      if (!user) {
        throw new UnauthorizedException('사용자를 찾을 수 없습니다.');
      }

      // login 함수와 동일한 페이로드 구조로 토큰 페이로드 생성
      const payload = {
        id: user.id,
        email: user.email,
        userGroup: user.userGroup,
      };

      // 완전한 페이로드로 새로운 Access Token 발급
      return this.createAccessToken(payload);
    } catch (error) {
      Logger.error('error', error);
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('토큰 갱신 중 오류가 발생했습니다.');
    }
  }

  // 회원가입 메서드 추가
  async register(email: string, password: string): Promise<Users> {
    try {
      // 비밀번호 유효성 검사 추가
      if (password.length < 6) {
        throw new UnauthorizedException(
          '비밀번호는 최소 6자 이상이어야 합니다.',
        );
      }

      // 이메일 형식 검사
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new UnauthorizedException('유효하지 않은 이메일 형식입니다.');
      }

      // 비밀번호 해시화
      const hashedPassword = await bcrypt.hash(password, 10);

      // 사용자 생성
      return await this.userService.create(email, hashedPassword);
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('회원가입 처리 중 오류가 발생했습니다.');
    }
  }

  // 엑세스 토큰 생성
  createAccessToken = (payload: any) => {
    Logger.log('createAdminAccessToken -> payload', payload);

    // 토큰 만료 시간 가져오기
    const ACCESS_TOKEN_EXPIRES = this.configService.get('JWT_ACCESS_EXPIRES');
    // 토큰 시크릿키 가져오기
    const jwtSecretKey = this.configService.get('JWT_SECRET');

    return jwt.sign(payload, jwtSecretKey, {
      expiresIn: ACCESS_TOKEN_EXPIRES,
    });
  };

  //  리프레쉬 토큰 생성
  createRefreshToken = (payload: any) => {
    Logger.log('createAdminRefreshToken -> payload', payload);

    // 토큰 시크릿키 가져오기
    const jwtRefreshSecretKey = this.configService.get('JWT_REFRESH_SECRET');
    // 토큰 만료 시간 가져오기
    const REFRESH_TOKEN_EXPIRES = this.configService.get('JWT_REFRESH_EXPIRES');

    return jwt.sign(payload, jwtRefreshSecretKey, {
      expiresIn: REFRESH_TOKEN_EXPIRES,
    });
  };
}
