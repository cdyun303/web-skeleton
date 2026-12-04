import type { Recordable } from '@vben/types';

import type { SystemType } from '.';

import { requestClient } from '#/api/request';

/**
 * 获取用户列表数据
 */
export async function getSystemUserListApi(params: Recordable<any>) {
  return requestClient.get<Array<SystemType.SystemUser>>('/system/user/list', {
    params,
  });
}

/**
 * 创建用户
 * @param data 用户数据
 */
export async function addSystemUserApi(
  data: Omit<SystemType.SystemUser, 'id'>,
) {
  return requestClient.post('/system/user', data);
}

/**
 * 更新用户
 * @param id
 * @param data 用户数据
 */
export async function updateSystemUserApi(
  id: string,
  data: Omit<SystemType.SystemUser, 'id'>,
) {
  return requestClient.put(`/system/user/${id}`, data);
}

/**
 * 删除用户
 * @param id 用户ID
 */
export async function deleteSystemUserApi(id: string) {
  return requestClient.delete(`/system/user/${id}`);
}
