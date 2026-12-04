import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridColumns } from '#/adapter/vxe-table';
import type { SafeguardType } from '#/api';

import { useDbTable } from '@cdyun/hooks';

import { $t } from '#/locales';

const { getEngineSelect, getCollationSelect } = useDbTable();
/**
 * 表单Schema
 */
export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'table_name',
      label: $t('safeguard.database.tableName'),
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'table_comment',
      label: $t('page.common.remark'),
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        allowClear: true,
        options: getEngineSelect(),
      },
      fieldName: 'table_engine',
      label: $t('safeguard.database.tableEnine'),
      rules: 'required',
    },
    {
      component: 'Cascader',
      componentProps: {
        class: 'w-full',
        allowClear: true,
        fieldNames: { label: 'label', value: 'value', children: 'options' },
        options: getCollationSelect(),
      },
      fieldName: 'table_collation',
      label: $t('safeguard.database.tableCollation'),
      rules: 'required',
    },
  ];
}

/**
 * 获取表格表单
 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'TABLE_NAME',
      label: $t('safeguard.database.tableName'),
    },
  ];
}

/**
 * 获取表格列配置
 * @description 使用函数的形式返回列数据而不是直接export一个Array常量，是为了响应语言切换时重新翻译表头
 * @param onActionClick 表格操作按钮点击事件
 */
export function useColumns(): VxeTableGridColumns<SafeguardType.DbTableRow> {
  return [
    { align: 'center', type: 'checkbox', width: 80 },
    {
      align: 'left',
      field: 'TABLE_NAME',
      title: $t('safeguard.database.tableName'),
      width: 200,
    },
    {
      field: 'TABLE_COMMENT',
      title: $t('page.common.remark'),
    },
    {
      field: 'TABLE_ROWS',
      title: $t('safeguard.database.tableRows'),
      width: 100,
    },
    {
      field: 'ENGINE',
      title: $t('safeguard.database.tableEnine'),
      width: 150,
    },
    {
      field: 'TABLE_COLLATION',
      title: $t('safeguard.database.tableCollation'),
      width: 180,
    },
    {
      field: 'CREATE_TIME',
      title: $t('page.common.createTime'),
      width: 180,
    },
    {
      field: 'operation',
      title: $t('page.common.operation'),
      align: 'center',
      fixed: 'right',
      width: 180,
      slots: { default: 'opAction' },
    },
  ];
}

/**
 * 字段列配置
 * @param onActionClick 表格操作按钮点击事件
 */
export function useSchemaColumns(): VxeTableGridColumns<SafeguardType.DbTableSchemaColumn> {
  return [
    { align: 'center', type: 'checkbox', width: 60 },
    {
      slots: { default: 'fieldRow' },
      align: 'left',
      field: 'field',
      title: '字段名称',
      width: 160,
    },
    {
      slots: { default: 'commentRow' },
      field: 'comment',
      title: '字段备注',
      minWidth: 120,
    },
    {
      slots: { default: 'lenRow' },
      field: 'len',
      title: '长度/值',
      width: 120,
    },
    {
      slots: { default: 'defaultRow' },
      field: 'default',
      title: '默认值',
      minWidth: 120,
    },
    {
      slots: { default: 'typeRow' },
      field: 'type',
      title: '字段类型',
      width: 150,
    },
    {
      slots: { default: 'pkRow' },
      field: 'primary_key',
      title: '主键',
      width: 60,
    },
    {
      slots: { default: 'incrementRow' },
      field: 'auto_increment',
      title: '自增',
      width: 60,
    },
    {
      slots: { default: 'nullableRow' },
      field: 'nullable',
      title: '为空',
      width: 60,
    },
  ];
}

/**
 * 索引列配置
 * @param onActionClick 表格操作按钮点击事件
 */
export function useKeysColumns(): VxeTableGridColumns<SafeguardType.DbTableSchemaKey> {
  return [
    { align: 'center', type: 'checkbox', width: 60 },
    {
      slots: { default: 'nameRow' },
      align: 'left',
      field: 'name',
      title: '索引名称',
    },
    {
      slots: { default: 'columnsRow' },
      field: 'columns',
      title: '索引字段',
    },
    {
      slots: { default: 'typeRow' },
      field: 'type',
      title: '索引类型',
      width: 260,
    },
  ];
}

/**
 * 字段表初始数据
 */
export const defaultFieldTableData: Array<SafeguardType.DbTableSchemaColumn> = [
  {
    field: 'id',
    comment: '主键',
    len: '',
    default: '',
    type: 'unsignedBigInteger',
    primary_key: true,
    auto_increment: true,
    nullable: false,
  },
  {
    field: 'create_at',
    comment: '创建时间',
    len: '',
    default: 'CURRENT_TIMESTAMP',
    type: 'dateTime',
    primary_key: false,
    auto_increment: false,
    nullable: false,
  },
  {
    field: 'update_at',
    comment: '更新时间',
    len: '',
    default: 'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    type: 'dateTime',
    primary_key: false,
    auto_increment: false,
    nullable: false,
  },
  {
    field: 'delete_at',
    comment: '软删除',
    len: '',
    default: '',
    type: 'dateTime',
    primary_key: false,
    auto_increment: false,
    nullable: true,
  },
];
