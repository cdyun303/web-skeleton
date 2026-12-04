<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemType } from '#/api';

import { useAccess } from '@vben/access';
import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { useCode } from '@cdyun/hooks';
import { Button, message } from 'antdv-next';

import { CdyunTableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteSystemRoleApi, getSystemRoleListApi } from '#/api';
import { $t } from '#/locales';

import { useColumns } from './data';
import Form from './modules/form.vue';
import Permission from './modules/permission.vue';

const { hasAccessByCodes } = useAccess();

const { $code } = useCode();

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const [PermDrawer, permDrawerApi] = useVbenDrawer({
  connectedComponent: Permission,
  destroyOnClose: true,
});

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useColumns(),
    height: 'auto',
    keepSource: true,
    pagerConfig: {
      enabled: false,
    },
    proxyConfig: {
      ajax: {
        query: async (_params) => {
          return await getSystemRoleListApi();
        },
      },
    },
    rowConfig: {
      keyField: 'id',
    },
    toolbarConfig: {
      custom: true,
      export: false,
      refresh: true,
      'refresh-options': { code: 'query' },
      zoom: true,
    },
    treeConfig: {
      parentField: 'pid',
      rowField: 'id',
      transform: false,
    },
  } as VxeTableGridOptions<SystemType.SystemRole>,
});

function onEdit(row: SystemType.SystemRole) {
  formDrawerApi.setData(row).open();
}
function onPermissions(row: SystemType.SystemRole) {
  let perm: string[] = [];
  if (row.menu && Array.isArray(row.menu)) {
    perm = row.menu.map((item) => item.id);
  }
  permDrawerApi
    .setData({
      id: row.id,
      parent_id: row.parent_id,
      permissions: perm,
    })
    .open();
}

function onDelete(row: SystemType.SystemRole) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [row.name]),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteSystemRoleApi(row.id)
    .then(() => {
      message.success({
        content: $t('ui.actionMessage.deleteSuccess', [row.name]),
        key: 'action_process_msg',
      });
      onRefresh();
    })
    .catch(() => {
      hideLoading();
    });
}

function onRefresh() {
  gridApi.query();
}

function onCreate() {
  formDrawerApi.setData(null).open();
}
</script>
<template>
  <Page auto-content-height>
    <FormDrawer @success="onRefresh" />
    <PermDrawer @success="onRefresh" />
    <Grid :table-title="$t('system.role.listTitle')">
      <template #opAction="{ row, level }">
        <CdyunTableAction
          v-if="
            Number(row.id) !== 1 &&
            !row.permissions?.includes('*') &&
            level !== 0
          "
          color="primary"
          :actions="[
            {
              text: $t('system.role.permBtn'),
              onClick: () => onPermissions(row),
              ifShow: () => {
                return (
                  hasAccessByCodes([$code('system.role.list')]) &&
                  row.show_toolbar
                );
              },
            },
            {
              text: $t('common.edit'),
              onClick: () => onEdit(row),
              ifShow: () => {
                return (
                  hasAccessByCodes([$code('system.role.update')]) &&
                  row.show_toolbar
                );
              },
            },
            {
              text: $t('common.delete'),
              color: 'red',
              alertConfirm: {
                title: $t('page.common.alertConfirmTips'),
                content: $t('ui.actionMessage.deleteConfirm', [row.title]),
                confirm: () => onDelete(row),
              },
              ifShow: () => {
                return (
                  hasAccessByCodes([$code('system.role.delete')]) &&
                  row.show_toolbar
                );
              },
            },
          ]"
        />
      </template>
      <template #toolbar-tools>
        <Button
          type="primary"
          @click="onCreate"
          v-if="hasAccessByCodes([$code('system.role.add')])"
        >
          <Plus class="size-5" />
          {{ $t('ui.actionTitle.create', [$t('system.role.sectionTitle')]) }}
        </Button>
      </template>
    </Grid>
  </Page>
</template>
