import type { Recordable } from '@vben/types';

import type { SystemType } from '.';

import { requestClient } from '#/api/request';

/**
 * 获取角色列表数据
 */
export async function getSystemRoleListApi(params: Recordable<any> = {}) {
  return requestClient.get<Array<SystemType.SystemRole>>('/system/role/list', {
    params,
  });
}

/**
 * 创建角色
 * @param data 角色数据
 */
export async function addSystemRoleApi(
  data: Omit<SystemType.SystemRole, 'id'>,
) {
  return requestClient.post('/system/role', data);
}

/**
 * 更新角色
 * @param id
 * @param data 角色数据
 */
export async function updateSystemRoleApi(
  id: string,
  data: Omit<SystemType.SystemRole, 'id'>,
) {
  return requestClient.put(`/system/role/${id}`, data);
}

/**
 * 删除角色
 * @param id
 */
export async function deleteSystemRoleApi(id: string) {
  return requestClient.delete(`/system/role/${id}`);
}

/**
 * 获取角色权限数据
 * @param id
 */
export async function getSystemRoleRulesApi(id: string) {
  return requestClient.get<Array<SystemType.SystemMenu>>(`/system/role/${id}`);
}

/**
 * 角色授权
 * @param data
 */
export async function setSystemPermissionsApi(
  data: SystemType.RolePermissions,
) {
  return requestClient.post(`/system/role/perm`, data);
}
