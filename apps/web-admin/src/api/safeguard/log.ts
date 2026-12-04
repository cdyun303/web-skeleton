import type { Recordable } from '@vben/types';

import type { SafeguardType } from '.';

import { requestClient } from '#/api/request';

/**
 * 行为日志列表
 */
export async function getSafeguardLogsListApi(params: Recordable<any> = {}) {
  return requestClient.get<Array<SafeguardType.UserLog>>(
    '/safeguard/log/list',
    {
      params,
    },
  );
}

/**
 * 行为日志删除
 * @param data
 */
export async function deleteSafeguardLogsApi(data: Recordable<any> = {}) {
  return requestClient.delete(`/safeguard/log/delete`, { data });
}
