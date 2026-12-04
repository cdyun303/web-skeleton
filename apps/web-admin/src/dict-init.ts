import { setDictHandler } from '@vben/stores';

import {
  getCoreAllDictApi,
  getCoreDictApi,
  getCoreDictVersionApi,
} from '#/api';

/**
 * 初始化字典处理，通过 API 获取字典数据
 */
export function initDict() {
  setDictHandler({
    getDict(code: string) {
      return getCoreDictApi(code);
    },
    getAllDicts() {
      return getCoreAllDictApi();
    },
    getVersion() {
      return getCoreDictVersionApi();
    },
  });
}
