import type { DictItem } from '@vben/stores';

import { requestClient } from '#/api/request';

/**
 * 获取系统字典
 */
export async function getCoreAllDictApi() {
  return requestClient.get<Record<string, DictItem[]>>('/core/dict/all');
}

/**
 * 获取系统指定字典
 */
export async function getCoreDictApi(code: string) {
  return requestClient.get<DictItem[]>('/core/dict/get', {
    params: { code },
  });
}

/**
 * 获取系统字典版本
 */
export async function getCoreDictVersionApi() {
  return requestClient.get<number | string>('/core/dict/version');
}
