import type { Recordable } from '@vben/types';

import type { SystemType } from '.';

import { requestClient } from '#/api/request';

/**
 * 获取部门列表数据
 */
export async function getSystemDeptListApi(params: Recordable<any> = {}) {
  return requestClient.get<Array<SystemType.SystemDept>>('/system/dept/list', {
    params,
  });
}

/**
 * 创建部门
 * @param data 部门数据
 */
export async function addSystemDeptApi(
  data: Omit<SystemType.SystemDept, 'children' | 'id'>,
) {
  return requestClient.post('/system/dept', data);
}

/**
 * 更新部门
 *
 * @param id 部门 ID
 * @param data 部门数据
 */
export async function updateSystemDeptApi(
  id: string,
  data: Omit<SystemType.SystemDept, 'children' | 'id'>,
) {
  return requestClient.put(`/system/dept/${id}`, data);
}

/**
 * 删除部门
 * @param id 部门 ID
 */
export async function deleteSystemDeptApi(id: string) {
  return requestClient.delete(`/system/dept/${id}`);
}
