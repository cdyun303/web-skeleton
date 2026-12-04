import { useEncrypt } from './use-encrypt';

const typeConverters: Record<
  'boolean' | 'number' | 'string',
  (value: unknown) => boolean | number | string
> = {
  boolean: Boolean,
  number: Number,
  string: String,
};

export function useTool() {
  /**
   * 递归遍历数组对象，按条件添加 disabled 字段
   * 如果 valueField 键值命中 value 数组，则当前项及其所有子级都添加 disabled: true
   * @param data       待遍历的树形数组
   * @param value      需要匹配的键值集合
   * @param valueField 用于匹配的键名，默认 'id'
   * @param childrenField 子级键名，默认 'children'
   * @returns 处理后的数组（已就地修改）
   */
  function traverseDataWithDisabled<
    T extends Record<string, any> & { disabled?: boolean },
  >(
    data: T[],
    value: T[typeof valueField][],
    valueField: keyof T = 'id',
    childrenField: keyof T = 'children',
  ): T[] {
    const valueSet = new Set(value);

    function traverse(list: T[], parentDisabled: boolean = false): void {
      for (const item of list) {
        const shouldDisable = parentDisabled || valueSet.has(item[valueField]);
        if (shouldDisable) {
          item.disabled = true;
        }

        if (Array.isArray(item[childrenField])) {
          traverse(item[childrenField], shouldDisable);
        }
      }
    }

    if (Array.isArray(data)) {
      traverse(data, false);
    }

    return data;
  }

  /**
   * 递归遍历树形数组，将指定字段的值转换为 boolean / number / string 类型
   * 仅转换对象上已存在的字段，子级通过 childrenField 递归处理
   * @param data         待遍历的树形数组
   * @param keyName      需要转换类型的字段名
   * @param type         目标类型
   * @param childrenField 子级键名，默认 'children'
   * @returns 处理后的数组（已就地修改）
   */
  function transformDataType<T extends Record<string, any>>(
    data: T[],
    keyName: keyof T,
    type: 'boolean' | 'number' | 'string',
    childrenField: keyof T = 'children',
  ): T[] {
    const convert = typeConverters[type];

    function traverse(list: T[]): void {
      for (const item of list) {
        if (keyName in item) {
          item[keyName] = convert(item[keyName]) as T[keyof T];
        }

        if (Array.isArray(item[childrenField])) {
          traverse(item[childrenField]);
        }
      }
    }

    if (Array.isArray(data)) {
      traverse(data);
    }

    return data;
  }

  /**
   * 生成指定长度的随机字符串
   * @param number 生成字符串的长度
   * @param type 类型：'letter' | 'mixed' | 'number'
   * @returns 返回生成的随机字符串
   */
  function generateRandom(
    number: number,
    type: 'letter' | 'mixed' | 'number' = 'mixed',
  ) {
    let x = 'AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz0123456789';
    if (type === 'number') {
      x = '0123456789';
    }
    if (type === 'letter') {
      x = 'AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz';
    }
    let str = '';
    for (let i = 0; i < number; i++) {
      str += x[Number.parseInt(String(Math.random() * x.length))];
    }
    return str;
  }

  /**
   * 按键名字母升序对对象进行排序
   * @param obj 一个具有字符串键和任意类型值的对象
   * @returns 返回一个新的对象，其属性按键名排序
   */
  function sortObjectByKey(obj: Record<string, any>): Record<string, any> {
    const sortedKeys = Object.keys(obj).toSorted();
    const result: Record<string, any> = {};

    for (const key of sortedKeys) {
      result[key] = obj[key];
    }

    return result;
  }

  /**
   * 使用给定的密钥对对象进行签名
   * @param obj 需要签名的对象
   * @param key 用于签名的密钥
   * @returns 通过SHA1哈希算法处理，返回签名后的字符串
   */
  async function signObjectWithKey(
    obj: Record<string, any>,
    key: string,
  ): Promise<string> {
    const sortedObj = sortObjectByKey(obj);
    const str = Object.keys(sortedObj)
      .map((k) => `${k}=${String(sortedObj[k])}`)
      .join('&');
    const encrypt = useEncrypt();
    return encrypt.sha1(str + key);
  }

  /**
   * 将下划线命名转换为驼峰命名
   * @param str 下划线格式的字符串，例如 "user_name"
   * @returns 驼峰格式的字符串，例如 "userName"
   *
   * 示例：
   *   toCamelCase('user_name')       // 'userName'
   *   toCamelCase('_id')             // 'id'
   *   toCamelCase('API_KEY_SECRET') // 'apiKeySecret'
   *   toCamelCase('alreadyCamel')   // 'alreadyCamel'
   */
  function toCamelCase(str: string): string {
    return str.replaceAll(/_+([a-zA-Z0-9])/g, (_, char: string) =>
      char.toUpperCase(),
    );
  }

  /**
   * 递归地将对象的所有 key 从下划线风格转为驼峰风格
   * @param obj 需要转换的对象
   * @returns 转换后的新对象
   *
   * 示例：
   *   const data = { user_name: 'Alice', profile_info: { avatar_url: '...' } };
   *   const camel = deepKeysToCamel(data);
   *   // { userName: 'Alice', profileInfo: { avatarUrl: '...' } }
   */
  function deepKeysToCamel<T>(obj: T): T {
    if (obj === null || obj === undefined || typeof obj !== 'object') {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map((item) => deepKeysToCamel(item)) as unknown as T;
    }

    const result: Record<string, any> = {};

    for (const key of Object.keys(obj)) {
      const camelKey = toCamelCase(key);
      const value = (obj as Record<string, any>)[key];

      result[camelKey] = deepKeysToCamel(value);
    }

    return result as T;
  }

  return {
    generateRandom,
    sortObjectByKey,
    signObjectWithKey,
    toCamelCase,
    deepKeysToCamel,
    traverseDataWithDisabled,
    transformDataType,
  };
}
