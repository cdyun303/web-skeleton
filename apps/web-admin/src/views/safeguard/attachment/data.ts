import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridColumns } from '#/adapter/vxe-table';
import type { SystemType } from '#/api';

import { useDictStore } from '@vben/stores';

import { z } from '#/adapter/form';
import { $t } from '#/locales';
const dictStore = useDictStore();

/**
 * 批量移动
 */
export function useBatchSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        allowClear: true,
        options: dictStore.getDictSync('attachment_type'),
      },
      fieldName: 'attachment_type',
      label: $t('safeguard.attachment.attachmentType'),
      rules: 'required',
    },
  ];
}

/**
 * 获取编辑表单的字段配置。如果没有使用多语言，可以直接export一个数组常量
 */
export function useSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'origin_name',
      label: $t('safeguard.attachment.originName'),
      rules: z
        .string()
        .min(
          2,
          $t('ui.formRules.minLength', [
            $t('safeguard.attachment.originName'),
            2,
          ]),
        )
        .max(
          20,
          $t('ui.formRules.maxLength', [
            $t('safeguard.attachment.originName'),
            20,
          ]),
        ),
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        allowClear: true,
        options: dictStore.getDictSync('attachment_type'),
      },
      fieldName: 'attachment_type',
      label: $t('safeguard.attachment.attachmentType'),
      rules: 'required',
    },
    {
      component: 'Textarea',
      componentProps: {
        maxLength: 50,
        rows: 3,
      },
      fieldName: 'remark',
      label: $t('page.common.remark'),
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
      fieldName: 'origin_name',
      label: $t('safeguard.attachment.originName'),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: dictStore.getDictSync('attachment_type'),
      },
      fieldName: 'attachment_type',
      label: $t('safeguard.attachment.attachmentType'),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: dictStore.getDictSync('upload_mode'),
      },
      fieldName: 'upload_mode',
      label: $t('safeguard.attachment.uploadMode'),
    },
  ];
}

/**
 * 获取表格列配置
 * @description 使用函数的形式返回列数据而不是直接export一个Array常量，是为了响应语言切换时重新翻译表头
 * @param onActionClick 表格操作按钮点击事件
 */
export function useColumns(): VxeTableGridColumns<SystemType.SystemDept> {
  return [
    { align: 'center', type: 'checkbox', width: 80 },
    {
      slots: { default: 'imageUrl' },
      field: 'url',
      title: $t('page.common.preview'),
      width: 100,
    },
    {
      align: 'left',
      field: 'origin_name',
      title: $t('safeguard.attachment.originName'),
    },
    {
      cellRender: {
        name: 'CellDict',
        props: { code: 'attachment_type', type: 'Text' },
      },
      field: 'attachment_type',
      title: $t('safeguard.attachment.attachmentType'),
      width: 150,
      visible: false,
    },
    {
      cellRender: {
        name: 'CellDict',
        props: { code: 'upload_mode', variant: 'filled' },
      },
      field: 'upload_mode',
      title: $t('safeguard.attachment.uploadMode'),
      width: 150,
    },
    { field: 'mime_type', title: $t('page.common.type'), width: 150 },
    {
      field: 'size_info',
      title: $t('safeguard.attachment.sizeInfo'),
      width: 150,
    },
    {
      field: 'create_at',
      title: $t('safeguard.attachment.createAt'),
      width: 150,
    },
    {
      field: 'remark',
      title: $t('page.common.remark'),
      visible: false,
    },
    {
      field: 'operation',
      title: $t('page.common.operation'),
      align: 'center',
      fixed: 'right',
      width: 150,
      slots: { default: 'opAction' },
    },
  ];
}
