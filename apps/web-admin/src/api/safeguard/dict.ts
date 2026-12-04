import type { Recordable } from '@vben/types';

import type { SafeguardType } from '.';

import { requestClient } from '#/api/request';

/**
 * 字典列表
 */
export async function getSafeguardDictListApi(params: Recordable<any> = {}) {
  return requestClient.get<Array<SafeguardType.DictRow>>(
    '/safeguard/dict/list',
    {
      params,
    },
  );
}

/**
 * 字典新增
 */
export async function addSafeguardDictApi(
  data: Omit<SafeguardType.DictRow, 'id'>,
) {
  return requestClient.post('/safeguard/dict', data);
}

/**
 * 字典更新
 */
export async function updateSafeguardDictApi(
  id: string,
  data: Omit<SafeguardType.DictRow, 'id'>,
) {
  return requestClient.put(`/safeguard/dict/${id}`, data);
}

/**
 * 字典删除
 * @param id
 */
export async function deleteSafeguardDictApi(id: string) {
  return requestClient.delete(`/safeguard/dict/${id}`);
}
