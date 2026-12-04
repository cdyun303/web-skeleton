import type { Recordable } from '@vben/types';

import type { SystemType } from '.';

import { requestClient } from '#/api/request';

/**
 * 获取菜单数据列表
 */
export async function getSystemMenuListApi(params: Recordable<any> = {}) {
  return requestClient.get<Array<SystemType.SystemMenu>>('/system/menu/list', {
    params,
  });
}

/**
 * 创建菜单
 * @param data 菜单数据
 */
export async function addSystemMenuApi(
  data: Omit<SystemType.SystemMenu, 'children' | 'id'>,
) {
  return requestClient.post('/system/menu', data);
}

/**
 * 更新菜单
 * @param id
 * @param data 菜单数据
 */
export async function updateSystemMenuApi(
  id: string,
  data: Omit<SystemType.SystemMenu, 'children' | 'id'>,
) {
  return requestClient.put(`/system/menu/${id}`, data);
}

/**
 * 删除菜单
 * @param id
 */
export async function deleteSystemMenuApi(id: string) {
  return requestClient.delete(`/system/menu/${id}`);
}
