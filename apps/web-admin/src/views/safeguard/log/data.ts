import type { OnActionClickFn, VxeTableGridColumns } from '#/adapter/vxe-table';
import type { SafeguardType } from '#/api';

import { $t } from '@vben/locales';

export function useColumns<T = SafeguardType.UserLog>(
  onActionClick: OnActionClickFn<T>,
): VxeTableGridColumns {
  return [
    { type: 'checkbox', width: 80 },
    {
      field: 'title',
      title: $t('safeguard.log.userOperation'),
      align: 'left',
      formatter: ({ row }) => {
        const arrTitle = row.title.split(',').map((item: any) => {
          return $t(item);
        });
        return arrTitle.join(' - ');
      },
    },
    {
      field: 'user',
      width: 160,
      title: $t('safeguard.log.username'),
      formatter: ({ row }) => {
        return row.user.username;
      },
    },
    {
      field: 'ip',
      width: 120,
      title: $t('page.common.ip'),
    },
    {
      field: 'os',
      width: 120,
      title: $t('page.common.os'),
    },
    {
      field: 'url',
      title: $t('safeguard.log.url'),
      width: 200,
      align: 'left',
      visible: false,
    },
    {
      field: 'param',
      minWidth: 100,
      title: $t('safeguard.log.param'),
      align: 'left',
      visible: false,
    },
    {
      field: 'create_at',
      title: $t('page.common.createTime'),
      width: 180,
    },
    {
      align: 'center',
      cellRender: {
        attrs: {
          nameField: 'name',
          nameTitle: $t('safeguard.log.sectionTitle'),
          onClick: onActionClick,
        },
        name: 'CellOperation',
        options: [
          {
            code: 'show',
            text: $t('ui.actionTitle.view'),
          },
        ],
      },
      field: 'operation',
      fixed: 'right',
      title: $t('page.common.operation'),
      width: 130,
    },
  ];
}
