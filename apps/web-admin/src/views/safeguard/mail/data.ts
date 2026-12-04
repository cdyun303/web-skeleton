import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridColumns } from '#/adapter/vxe-table';
import type { SafeguardType } from '#/api';

import { $t } from '#/locales';

/**
 * 测试邮件表单
 */
export function useSendFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'email',
      componentProps: {
        placeholder: $t('safeguard.mail.sendInputPlaceholder'),
      },
      label: $t('safeguard.mail.sendText'),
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
      fieldName: 'from',
      label: $t('safeguard.mail.from'),
    },
    {
      component: 'Input',
      fieldName: 'email',
      label: $t('safeguard.mail.email'),
    },
    {
      component: 'Select',
      fieldName: 'status',
      componentProps: {
        allowClear: true,
        options: [
          {
            label: $t('safeguard.mail.statusSuccess'),
            value: 'success',
          },
          {
            label: $t('safeguard.mail.statusFailed'),
            value: 'failure',
          },
        ],
      },
      label: $t('safeguard.mail.status'),
    },
  ];
}

/**
 * 获取表格列配置
 */
export function useColumns(): VxeTableGridColumns<SafeguardType.DbTableRow> {
  return [
    { align: 'center', fixed: 'left', type: 'checkbox', width: 80 },
    {
      field: 'id',
      title: $t('page.common.id'),
      width: 80,
    },
    {
      field: 'gateway',
      title: $t('safeguard.mail.gateway'),
      width: 120,
    },
    {
      field: 'from',
      title: $t('safeguard.mail.from'),
      width: 160,
    },
    {
      field: 'email',
      title: $t('safeguard.mail.email'),
      minWidth: 160,
    },
    {
      field: 'code',
      title: $t('safeguard.mail.code'),
      width: 120,
    },
    {
      slots: { default: 'status' },
      field: 'status',
      title: $t('safeguard.mail.status'),
      width: 150,
    },
    {
      field: 'response',
      title: $t('safeguard.mail.response'),
      width: 150,
    },
    {
      field: 'create_at',
      title: $t('safeguard.mail.createAt'),
      width: 160,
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
