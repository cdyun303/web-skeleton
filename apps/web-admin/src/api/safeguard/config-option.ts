import type { Recordable } from '@vben/types';

import type { SafeguardType } from '.';

import { requestClient } from '#/api/request';

/**
 * 获取平台OPTION配置
 */
export async function getConfigOptionApi(params: Recordable<any> = {}) {
  return requestClient.get<Array<SafeguardType.ConfigOptionRow>>(
    '/safeguard/config_option/list',
    { params },
  );
}

/**
 * 平台配置OPTION创建
 * @param data 平台配置OPTION数据
 */
export async function addConfigOptionApi(
  data: Omit<SafeguardType.ConfigOptionRow, 'id'>,
) {
  return requestClient.post('/safeguard/config_option', data);
}

/**
 * 平台配置OPTION更新
 * @param id
 * @param data 平台配置OPTION数据
 */
export async function updateConfigOptionApi(
  id: string,
  data: Omit<SafeguardType.ConfigOptionRow, 'id'>,
) {
  return requestClient.put(`/safeguard/config_option/${id}`, data);
}

/**
 * 平台配置OPTION删除
 * @param id
 */
export async function deleteConfigOptionApi(id: string) {
  return requestClient.delete(`/safeguard/config_option/${id}`);
}

/**
 * 平台配置Option批量删除
 * @param data
 */
export async function deleteMoreConfigOptionApi(data: Recordable<any> = {}) {
  return requestClient.delete(`/safeguard/config_option/delete`, { data });
}
