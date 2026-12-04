import type { Recordable } from '@vben/types';

import type { SafeguardType } from '.';

import { requestClient } from '#/api/request';

/**
 * 字典Option列表
 */
export async function getDictOptionListApi(params: Recordable<any> = {}) {
  return requestClient.get<Array<SafeguardType.DictOptionRow>>(
    '/safeguard/dict_option/list',
    {
      params,
    },
  );
}

/**
 * 字典Option新增
 */
export async function addDictOptionApi(
  data: Omit<SafeguardType.DictOptionRow, 'id'>,
) {
  return requestClient.post('/safeguard/dict_option', data);
}

/**
 * 字典Option更新
 */
export async function updateDictOptionApi(
  id: string,
  data: Omit<SafeguardType.DictRow, 'id'>,
) {
  return requestClient.put(`/safeguard/dict_option/${id}`, data);
}

/**
 * 字典Option删除
 * @param id
 */
export async function deleteDictOptionApi(id: string) {
  return requestClient.delete(`/safeguard/dict_option/${id}`);
}

/**
 * 字典Option批量删除
 * @param data
 */
export async function deleteMoreDictOptionApi(data: Recordable<any> = {}) {
  return requestClient.delete(`/safeguard/dict_option/delete`, { data });
}
