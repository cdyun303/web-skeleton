import type { Recordable } from '@vben/types';

import type { SafeguardType } from '.';

import { requestClient } from '#/api/request';

/**
 * 数据库表列表
 */
export async function getDbTableListApi(params: Recordable<any> = {}) {
  return requestClient.get<Array<SafeguardType.DbTableRow>>(
    '/safeguard/database/list',
    {
      params,
    },
  );
}

/**
 * 获取表Schema
 */
export async function getDbTableSchemaApi(table: string) {
  return requestClient.get<SafeguardType.DbTableSchema>(
    '/safeguard/database/schema',
    {
      params: { table },
    },
  );
}

/**
 * 数据库表新增
 */
export async function addDbTableApi(
  data: Omit<SafeguardType.DbTableRowLower, 'table'>,
) {
  return requestClient.post('/safeguard/database', data);
}

/**
 * 数据库表更新
 */
export async function updateDbTableApi(
  table: string,
  data: Omit<SafeguardType.DbTableRowLower, 'table'>,
) {
  return requestClient.put(`/safeguard/database/update`, { table, ...data });
}

/**
 * 数据库表删除
 * @param data
 */
export async function deleteDbTableApi(data: Recordable<any> = {}) {
  return requestClient.delete(`/safeguard/database/delete`, { data });
}
