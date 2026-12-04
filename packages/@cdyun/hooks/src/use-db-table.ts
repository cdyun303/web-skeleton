import dbTable from './db-table.json';

export interface DbTableType {
  [key: string]: any;
  collation: Record<string, string[]>;
  engine: string[];
  type: string[];
  key_type: string[];
}

export interface DbSelectOption {
  label: string;
  value: string;
}

export interface DbSelectOptionGroup {
  label: string;
  options: DbSelectOption[];
}

const dbTableData = dbTable as DbTableType;

export function useDbTable() {
  // 获取全部数据
  function getAll(key: string = ''): DbTableType {
    if (key) {
      return dbTableData[key] ?? {};
    }
    return dbTableData;
  }

  // 获取存储引擎选择器选项
  function getEngineSelect(): DbSelectOption[] {
    return dbTableData.engine.map((item) => ({
      label: item,
      value: item,
    }));
  }

  // 获取排序规则选择器选项，charset 为空时按字符集分组
  function getCollationSelect(
    charset: string = '',
  ): DbSelectOption[] | DbSelectOptionGroup[] {
    const collation = dbTableData.collation;
    if (charset) {
      return (collation[charset] ?? []).map((item) => ({
        label: item,
        value: item,
      }));
    }
    return Object.keys(collation).map((key) => ({
      label: key,
      value: key,
      options: (collation[key] ?? []).map((item) => ({
        label: item,
        value: item,
      })),
    }));
  }

  // 获取字符集选择器选项
  function getCharsetSelect(): DbSelectOption[] {
    return Object.keys(dbTableData.collation).map((key) => ({
      label: key,
      value: key,
    }));
  }

  // 获取表类型选择器选项
  function getTableTypeSelect(): DbSelectOption[] {
    return dbTableData.type.map((item) => ({
      label: item,
      value: item,
    }));
  }

  // 获取表索引类型选择器选项
  function getTableKeyTypeSelect(): DbSelectOption[] {
    return dbTableData.key_type.map((item) => ({
      label: item,
      value: item,
    }));
  }

  return {
    getAll,
    getEngineSelect,
    getCollationSelect,
    getCharsetSelect,
    getTableTypeSelect,
    getTableKeyTypeSelect,
  };
}
