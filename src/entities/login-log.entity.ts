import { Entity, PrimaryGeneratedColumn, PrimaryColumn, Column } from 'typeorm';

/**
 * 접속로그
 * (메뉴) 관리자설정- 사용자관리 - 접속로그 관리
 */
@Entity()
export class LoginLog {
  @PrimaryGeneratedColumn('increment', {
    type: 'bigint',
    comment: 'Primary Key, Index',
  })
  logId: number;

  @PrimaryColumn('varchar', {
    length: 20,
    comment: '사용자id',
  })
  logUserId: string;

  @PrimaryColumn('timestamp', {
    comment: '로그인 시간',
  })
  logLoginTime: Date;

  @Column('timestamp', {
    nullable: true,
    comment: '로그아웃 시간',
  })
  logLogoutTime: Date;

  @Column('varchar', {
    length: 20,
    nullable: true,
    comment: '접속 누적 시간',
  })
  logLoginTotalTime: string;

  @Column('varchar', {
    nullable: true,
    comment: '접속 IP',
  })
  logLoginIp: string;
}
