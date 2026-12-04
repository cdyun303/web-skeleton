import type { ProfileType } from '.';

import { requestClient } from '#/api/request';

/**
 * 更新用户信息
 */
export async function updateProfileUserInfoApi(data: ProfileType.UserParams) {
  return requestClient.put('/profile/user/update', data);
}
