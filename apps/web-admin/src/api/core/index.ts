import type { HttpResponse } from '@vben/request';
import type { Recordable } from '@vben/types';

import type { SystemType } from '..';

export namespace CoreType {
  /** 登录接口参数 */
  export interface LoginParams {
    password?: string;
    username?: string;
  }

  /** 登录接口返回值 */
  export interface TokenResult {
    accessToken: string;
    refreshToken: string;
    etag?: string;
  }

  /** 刷新Token接口返回值 */
  export interface RefreshResult {
    data: HttpResponse<TokenResult>;
    status: number;
  }

  /** 用户信息 */
  export interface SystemUser {
    [key: string]: any;
    id: string;
    username?: string;
    status?: number;
    password?: string;
    real_name?: string;
    roles?: Array<SystemType.SystemRole>;
    dept?: Array<SystemType.SystemDept>;
    create_at?: string;
  }

  /** 字典信息 */
  export interface SystemDict {
    [key: string]: any;
    form_component: Recordable<any>;
    user_status: Recordable<any>;
    data_status: Recordable<any>;
    sex: Recordable<any>;
    yes_no: Recordable<any>;
    attachment_type: Recordable<any>;
    upload_mode: Recordable<any>;
  }

  /** 上传 */
  export interface UploadFileParams {
    file: File;
    onError?: (error: Error) => void;
    onProgress?: (progress: { percent: number }) => void;
    onSuccess?: (data: any, file: File) => void;
    onUploadProgress?: (progressEvent: {
      loaded: number;
      total?: number;
    }) => void;
  }
}

export * from './auth';
export * from './dict';
export * from './system';
export * from './upload';
