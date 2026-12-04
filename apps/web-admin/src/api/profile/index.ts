export namespace ProfileType {
  /** 个人日志 */
  export interface UserLog {
    [key: string]: any;
    id: string;
    ip: string;
    create_at?: string;
  }

  /** 站内信 */
  export interface UserNotice {
    [key: string]: any;
    id: string;
    title: string;
    content: string;
    status: number;
    type: number;
    create_at?: string;
  }

  /** 重置密码接口参数 */
  export interface ResetParams {
    password?: string;
    new_password?: string;
    confirm_password?: string;
  }

  /** 个人信息 */
  export interface UserParams {
    [key: string]: any;
    username?: string;
    real_name?: string;
    email?: string;
    phone?: string;
    summary?: string;
  }
}

export * from './log';
export * from './notice';
export * from './security';
export * from './user';
