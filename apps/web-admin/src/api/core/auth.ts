import type { RouteRecordStringComponent } from '@vben/types';

import type { CoreType } from '.';

import { requestClient } from '#/api/request';

/**
 * 获取用户信息
 */
export async function getUserInfoApi() {
  return requestClient.get<CoreType.SystemUser>('/core/auth/user');
}

/**
 * 获取用户权限码
 */
export async function getAccessCodesApi() {
  return requestClient.get<string[]>('/core/auth/codes');
}

/**
 * 获取用户所有菜单
 */
export async function getAllMenusApi() {
  return requestClient.get<RouteRecordStringComponent[]>('/core/auth/menu');
}
