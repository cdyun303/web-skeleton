<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemType } from '#/api';

import { useAccess } from '@vben/access';
import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { useCode } from '@cdyun/hooks';
import { Button, message } from 'antdv-next';

import { CdyunTableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteSystemDeptApi, getSystemDeptListApi } from '#/api';
import { $t } from '#/locales';

import { useColumns } from './data';
import Form from './modules/form.vue';

const { hasAccessByCodes } = useAccess();

const { $code } = useCode();

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

/**
 * 编辑部门
 * @param row
 */
function onEdit(row: SystemType.SystemDept) {
  formDrawerApi.setData(row).open();
}

/**
 * 添加下级部门
 * @param row
 */
function onAppend(row: SystemType.SystemDept) {
  formDrawerApi.setData({ parent_id: row.id }).open();
}

/**
 * 创建新部门
 */
function onCreate() {
  formDrawerApi.setData(null).open();
}

/**
 * 删除部门
 * @param row
 */
function onDelete(row: SystemType.SystemDept) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [row.name]),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteSystemDeptApi(row.id)
    .then(() => {
      message.success({
        content: $t('ui.actionMessage.deleteSuccess', [row.name]),
        key: 'action_process_msg',
      });
      refreshGrid();
    })
    .catch(() => {
      hideLoading();
    });
}

const [Grid, gridApi] = useVbenVxeGrid({
  gridEvents: {},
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
          return await getSystemDeptListApi();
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
      parentField: 'paernt_id',
      rowField: 'id',
      transform: false,
    },
  } as VxeTableGridOptions,
});

/**
 * 刷新表格
 */
function refreshGrid() {
  gridApi.query();
}
</script>
<template>
  <Page auto-content-height>
    <FormDrawer @success="refreshGrid" />
    <Grid :table-title="$t('system.dept.listTitle')">
      <template #opAction="{ row }">
        <CdyunTableAction
          color="primary"
          :actions="[
            {
              text: $t('page.common.addChildren'),
              onClick: () => onAppend(row),
              auth: [$code('system.dept.add')],
            },
            {
              text: $t('common.edit'),
              onClick: () => onEdit(row),
              auth: [$code('system.dept.update')],
            },
            {
              text: $t('common.delete'),
              color: 'red',
              alertConfirm: {
                title: $t('page.common.alertConfirmTips'),
                content: $t('ui.actionMessage.deleteConfirm', [row.name]),
                confirm: () => onDelete(row),
              },
              auth: [$code('system.dept.delete')],
            },
          ]"
        />
      </template>
      <template #toolbar-tools>
        <Button
          type="primary"
          @click="onCreate"
          v-if="hasAccessByCodes([$code('system.dept.add')])"
        >
          <Plus class="size-5" />
          {{ $t('ui.actionTitle.create', [$t('system.dept.sectionTitle')]) }}
        </Button>
      </template>
    </Grid>
  </Page>
</template>
