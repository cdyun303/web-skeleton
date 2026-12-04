import type { Recordable } from '@vben/types';

import type { ProfileType } from '.';

import { requestClient } from '#/api/request';

/**
 * 获取用户个人日志
 */
export async function getProfileLogsApi(params: Recordable<any> = {}) {
  return requestClient.get<Array<ProfileType.UserLog>>('/profile/log/list', {
    params,
  });
}
