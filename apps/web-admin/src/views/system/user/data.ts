import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridColumns } from '#/adapter/vxe-table';

import { useDictStore } from '@vben/stores';

import { getSystemDeptListApi, getSystemRoleListApi } from '#/api';
import { $t } from '#/locales';
const dictStore = useDictStore();
export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'username',
      label: $t('system.user.userName'),
      rules: 'required',
    },
    {
      component: 'InputPassword',
      fieldName: 'password',
      label: $t('system.user.password'),
    },
    {
      component: 'Input',
      fieldName: 'real_name',
      label: $t('system.user.realName'),
      rules: 'required',
    },
    {
      component: 'ApiTreeSelect',
      componentProps: {
        allowClear: true,
        api: getSystemRoleListApi,
        params: { format: 'select' },
        multiple: true,
        treeDefaultExpandAll: true,
        class: 'w-full',
        labelField: 'title',
        valueField: 'id',
        childrenField: 'children',
      },
      fieldName: 'roles',
      label: $t('system.role.sectionTitle'),
      rules: 'required',
    },
    {
      component: 'ApiTreeSelect',
      componentProps: {
        allowClear: true,
        api: getSystemDeptListApi,
        multiple: true,
        treeDefaultExpandAll: true,
        class: 'w-full',
        labelField: 'name',
        valueField: 'id',
        childrenField: 'children',
      },
      fieldName: 'dept',
      label: $t('system.dept.sectionTitle'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: dictStore.getDictSync('user_gender'),
        optionType: 'button',
      },
      defaultValue: 3,
      fieldName: 'gender',
      label: $t('page.common.gender'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: dictStore.getDictSync('user_status'),
        optionType: 'button',
      },
      defaultValue: 1,
      fieldName: 'status',
      label: $t('page.common.status'),
    },
    {
      component: 'Textarea',
      fieldName: 'remark',
      label: $t('page.common.remark'),
    },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'username',
      label: $t('system.user.userName'),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: dictStore.getDictSync('user_status'),
      },
      fieldName: 'status',
      label: $t('page.common.status'),
    },
  ];
}

export function useColumns(): VxeTableGridColumns {
  return [
    {
      field: 'id',
      title: $t('page.common.id'),
      width: 80,
    },
    {
      field: 'username',
      title: $t('system.user.userName'),
      width: 150,
    },
    {
      field: 'real_name',
      title: $t('system.user.realName'),
      width: 150,
    },
    {
      title: $t('system.role.sectionTitle'),
      width: 200,
      formatter: ({ row }) =>
        row.roles.map((item: any) => item.title).join(','),
    },
    {
      field: 'remark',
      minWidth: 100,
      title: $t('page.common.remark'),
    },
    {
      field: 'status',
      title: $t('page.common.status'),
      width: 150,
      cellRender: { name: 'CellDict', props: { code: 'user_status' } },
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
      width: 180,
      slots: { default: 'opAction' },
    },
  ];
}
