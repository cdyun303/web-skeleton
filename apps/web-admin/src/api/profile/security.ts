import type { ProfileType } from '.';

import { requestClient } from '#/api/request';

/**
 * 重置密码
 */
export async function resetProfilePasswordApi(data: ProfileType.ResetParams) {
  return requestClient.put('/profile/security/update', data, {
    withCredentials: true,
  });
}
