import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridColumns } from '#/adapter/vxe-table';
import type { SystemType } from '#/api';

import { useTool } from '@cdyun/hooks';

import { getSystemRoleListApi } from '#/api';
import { $t } from '#/locales';

const { traverseDataWithDisabled } = useTool();

export function useFormSchema(id: string): VbenFormSchema[] {
  return [
    {
      component: 'ApiTreeSelect',
      componentProps: {
        allowClear: true,
        api: getSystemRoleListApi,
        class: 'w-full',
        labelField: 'title',
        valueField: 'id',
        childrenField: 'children',
        afterFetch: (data) => {
          return traverseDataWithDisabled(data, [id]);
        },
      },
      fieldName: 'parent_id',
      label: $t('system.role.pid'),
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'title',
      label: $t('system.role.title'),
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'code',
      label: $t('system.role.name'),
      rules: 'required',
    },
    {
      component: 'Textarea',
      fieldName: 'remark',
      label: $t('page.common.remark'),
    },
  ];
}

export function usePermissionsSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'permissions',
      formItemClass: 'items-start',
      label: '',
      modelPropName: 'modelValue',
      labelWidth: 0,
    },
  ];
}

export function useColumns(): VxeTableGridColumns<SystemType.SystemRole> {
  return [
    {
      treeNode: true,
      align: 'left',
      field: 'title',
      title: $t('system.role.title'),
      width: 220,
    },
    {
      field: 'code',
      title: $t('system.role.name'),
      width: 100,
    },
    {
      field: 'remark',
      minWidth: 100,
      title: $t('page.common.remark'),
    },
    {
      field: 'create_at',
      title: $t('page.common.createTime'),
      width: 160,
    },
    {
      field: 'operation',
      title: $t('page.common.operation'),
      align: 'center',
      fixed: 'right',
      width: 220,
      slots: { default: 'opAction' },
    },
  ];
}
