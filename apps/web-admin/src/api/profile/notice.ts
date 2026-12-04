import type { Recordable } from '@vben/types';

import type { ProfileType } from '.';
import type { IdType } from '..';

import { requestClient } from '#/api/request';

/**
 * 获取用户站内信
 */
export async function getProfileNoticeApi(params: Recordable<any> = {}) {
  return requestClient.get<Array<ProfileType.UserNotice>>(
    '/profile/notice/list',
    {
      params,
    },
  );
}

/**
 * 用户站内信已读
 */
export async function readProfileNoticeApi(data: IdType) {
  return requestClient.post('/profile/notice/read', data);
}

/**
 * 删除用户站内信
 * @param data
 */
export async function deleteProfileNoticeApi(data: IdType) {
  return requestClient.post('/profile/notice/delete', data);
}
