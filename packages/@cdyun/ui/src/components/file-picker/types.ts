import type { VNode } from 'vue';

import type { Recordable } from '@vben/types';

/** 附件数据行，字段与后端返回保持一致，可通过 valueField 指定回填字段 */
export interface FilePickerRow {
  [key: string]: any;
  name?: string;
  create_at?: string;
  id?: number | string;
  type?: string;
  size?: string;
  url?: string;
}

/** 附件列表接口返回结构，兼容数组与常见的分页包裹结构 */
export interface FilePickerListResult {
  [key: string]: any;
  items?: FilePickerRow[];
  total?: number;
}

export type FilePickerFetchApi = (
  params?: Recordable<any>,
) => Promise<FilePickerListResult>;

export interface FilePickerProps {
  /** 附件按钮名字 */
  btnText?: string;
  /** Card预览样式 Class */
  cardClass?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 请求API以获得附件的数据 */
  api?: FilePickerFetchApi;
  /** 弹窗表格高度 */
  gridHeight?: number | string;
  /** 弹窗标题 */
  modalTitle?: string;
  /** input组件的值属性名称（如 antd 为 'value'、element 为 'model-value'）。组件自身的取值始终通过 v-model 交互 */
  modelValueProp?: string;
  /** 请求参数 */
  params?: Recordable<any>;
  /** 输入框占位文案 */
  placeholder?: string;
  /** 表格行主键字段 */
  rowKey?: string;
  /** 预览样式 */
  type?: 'card' | 'input';
  /** 点击表格行时回填到输入框的字段名 */
  valueField?: string;
  /** 接口响应待转换字段名 */
  fieldNames?: FilePickerRow;
  /** 上传组件 */
  uploadComponent?: VNode;
}
