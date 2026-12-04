import type { Recordable } from '@vben/types';

import type { SafeguardType } from '.';

import { requestClient } from '#/api/request';

/**
 * 获取平台配置
 */
export async function getSafeguardSystemConfigApi(
  params: Recordable<any> = {},
) {
  return requestClient.get<Array<SafeguardType.ConfigRow>>(
    '/safeguard/config/list',
    { params },
  );
}

/**
 * 平台配置创建
 * @param data 平台配置数据
 */
export async function addSafeguardSystemConfigApi(
  data: Omit<SafeguardType.ConfigRow, 'id'>,
) {
  return requestClient.post('/safeguard/config', data);
}

/**
 * 平台配置更新
 * @param id
 * @param data 平台配置数据
 */
export async function updateSafeguardSystemConfigApi(
  id: string,
  data: Omit<SafeguardType.ConfigRow, 'id'>,
) {
  return requestClient.put(`/safeguard/config/${id}`, data);
}

/**
 * 平台配置删除
 * @param id
 */
export async function deleteSafeguardSystemConfigApi(id: string) {
  return requestClient.delete(`/safeguard/config/${id}`);
}

/**
 * 平台配置保存
 * @param data
 */
export async function saveSafeguardSystemConfigApi(data: Recordable<any>) {
  return requestClient.post('/safeguard/config/save_option', data);
}
