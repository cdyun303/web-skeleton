import type { TableProps } from 'antdv-next';

import type { VbenFormSchema } from '#/adapter/form';
import type { ProfileType } from '#/api';

import { z } from '#/adapter/form';
import { $t } from '#/locales';

export function useSecurityFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'InputPassword',
      componentProps: {
        placeholder: $t('profile.security.passwordTip'),
      },
      fieldName: 'password',
      label: $t('profile.security.password'),
      rules: 'required',
    },
    {
      component: 'InputPassword',
      componentProps: {
        passwordStrength: true,
        placeholder: $t('profile.security.newPasswordTip'),
      },
      fieldName: 'new_password',
      label: $t('profile.security.newPassword'),
      renderComponentContent() {
        return {
          strengthText: () => $t('profile.security.passwordStrength'),
        };
      },
      rules: z
        .string()
        .min(1, { message: $t('profile.security.newPasswordTip') }),
    },
    {
      component: 'InputPassword',
      componentProps: {
        placeholder: $t('profile.security.confirmPasswordTip'),
      },
      dependencies: {
        rules(values) {
          const { new_password } = values;
          return z
            .string({ error: $t('profile.security.confirmPasswordTip') })
            .min(1, { message: $t('profile.security.confirmPasswordTip') })
            .refine((value) => value === new_password, {
              message: $t('profile.security.nEqPasswordTip'),
            });
        },
        triggerFields: ['new_password'],
      },
      fieldName: 'confirm_password',
      label: $t('profile.security.confirmPassword'),
    },
  ];
}

export function useInfoFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'username',
      label: $t('system.user.userName'),
      rules: 'required',
      disabled: true,
    },
    {
      component: 'Input',
      fieldName: 'realName',
      label: $t('system.user.realName'),
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'phone',
      label: $t('system.user.phone'),
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'email',
      label: $t('system.user.email'),
      rules: 'required',
    },
    {
      component: 'Textarea',
      fieldName: 'summary',
      label: $t('system.user.summary'),
    },
  ];
}

export function useLogColumns(): TableProps<ProfileType.UserLog>['columns'] {
  return [
    {
      key: 'ip',
      dataIndex: 'ip',
      align: 'center',
      width: 220,
      title: $t('page.common.ip'),
    },
    {
      key: 'title',
      dataIndex: 'title',
      ellipsis: true,
      title: $t('page.common.operation'),
      render: (_, record) => {
        const arrTitle = record.title.split(',').map((item: any) => {
          return $t(item);
        });
        return arrTitle.join(' - ');
      },
    },
    {
      key: 'create_at',
      dataIndex: 'create_at',
      align: 'center',
      title: $t('page.common.createTime'),
      width: 220,
    },
  ];
}

export function useNoticeColumns(): TableProps<ProfileType.UserNotice>['columns'] {
  return [
    {
      key: 'title',
      dataIndex: 'title',
      title: $t('profile.notice.title'),
    },
    {
      key: 'status',
      dataIndex: 'status',
      align: 'center',
      title: $t('page.common.status'),
      width: 180,
      sorter: (a, b) => a.status - b.status,
    },
    // {
    //   key: 'type',
    //   dataIndex: 'type',
    //   align: 'center',
    //   title: $t('page.common.type'),
    //   width: 180,
    // },
    {
      key: 'create_at',
      dataIndex: 'create_at',
      align: 'center',
      title: $t('page.common.createTime'),
      width: 180,
    },
    {
      title: $t('page.common.operation'),
      key: 'action',
      align: 'center',
      fixed: 'end',
      width: 180,
    },
  ];
}
