import type { Preferences } from '@vben/preferences';
import type { AxiosResponse } from '@vben/request';
import type { DeepPartial } from '@vben/types';

import type { CoreType } from '.';

import { LocalStorageDriver, StorageManager } from '@vben/utils';

import { useTool } from '@cdyun/hooks';

import { baseRequestClient, requestClient } from '#/api/request';

const { deepKeysToCamel } = useTool();

/**
 * 登录
 */
export async function loginApi(data: CoreType.LoginParams) {
  return requestClient
    .post<CoreType.TokenResult>('/core/system/login', data, {
      withCredentials: true,
    })
    .then((res) => {
      return deepKeysToCamel(res);
    });
}

/**
 * 刷新accessToken
 */
export async function refreshTokenApi(refreshToken: null | string) {
  return baseRequestClient
    .get<CoreType.RefreshResult>('/core/system/refresh', {
      withCredentials: true,
      headers: {
        Authorization: refreshToken,
      },
      params: {
        Authorization: refreshToken,
      },
    })
    .then((res) => {
      return deepKeysToCamel(res.data.data);
    });
}

/**
 * 退出登录
 */
export async function logoutApi() {
  return requestClient.post('/core/system/logout', null, {
    withCredentials: true,
  });
}

/**
 * 获取系统配置
 *
 * 注意：该接口在应用启动阶段（initApplication）调用，此时 Pinia 尚未初始化，
 * 因此必须使用无认证拦截器的 baseRequestClient，不能使用 requestClient，
 * 否则请求拦截器中 useAccessStore() 会因 Pinia 未安装而抛错。
 */
export async function getCoreConfigApi(
  cachePrefix: string = 'app-admin',
): Promise<DeepPartial<Preferences>> {
  const res = await baseRequestClient.get<
    AxiosResponse<{
      code: number;
      data: DeepPartial<Preferences> & { version: number };
    }>
  >('/core/system/config');
  const result = res.data;
  if (result?.code === 0) {
    const cache: StorageManager = new StorageManager({
      driver: new LocalStorageDriver(),
      prefix: cachePrefix,
    });
    const versionKey = 'preferences-version';
    const version = await cache.getItem(versionKey);
    if (result.data.version && version !== result.data.version) {
      await cache.setItem(versionKey, result.data.version);
      return result.data;
    }
    return {};
  }
  return {};
}
