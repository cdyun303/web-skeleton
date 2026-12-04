<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SafeguardType } from '#/api';

import { ref } from 'vue';

import { useAccess } from '@vben/access';
import { Page, useVbenDrawer } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { useCode } from '@cdyun/hooks';
import { Plus, Trash } from '@cdyun/icons';
import { Button, message, Space } from 'antdv-next';

import { CdyunTableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteDbTableApi, getDbTableListApi } from '#/api';

import { useColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

const { hasAccessByCodes } = useAccess();

const { $code } = useCode();

const selectRow = ref<string[]>([]);

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const [Grid, gridApi] = useVbenVxeGrid<SafeguardType.DbTableRow>({
  formOptions: {
    schema: useGridFormSchema(),
    submitOnChange: false,
    showCollapseButton: false,
    wrapperClass: 'grid-cols-1 md:grid-cols-3 lg:grid-cols-5',
  },
  gridEvents: {
    checkboxChange: () => {
      getSelectEvent();
    },
    checkboxAll: () => {
      getSelectEvent();
    },
  },
  gridOptions: {
    columns: useColumns(),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getDbTableListApi({
            page: page.currentPage,
            limit: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'TABLE_NAME',
    },
    pagerConfig: {
      pageSize: 12,
    },
    toolbarConfig: {
      custom: true,
      export: false,
      refresh: true,
      'refresh-options': { code: 'query', queryMethod: () => onRefresh() },
      search: true,
      zoom: true,
    },
  } as VxeTableGridOptions<SafeguardType.DbTableRow>,
});

/**
 * 获取选中数据
 */
function getSelectEvent() {
  if (gridApi.grid) {
    selectRow.value = gridApi.grid.getCheckboxRecords().map((item) => {
      return item.TABLE_NAME;
    });
  }
}

/**
 * 创建
 */
function onCreate() {
  formDrawerApi.setData(null).open();
}

/**
 * 编辑
 */
async function onEdit(row: SafeguardType.DbTableRow) {
  formDrawerApi.setData(row).open();
}

/**
 * 删除
 */
async function onDelete(row: SafeguardType.DbTableRow) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [row.TABLE_NAME]),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteDbTableApi({
    table: row.TABLE_NAME,
  })
    .then(() => {
      message.success({
        content: $t('ui.actionMessage.deleteSuccess', [row.TABLE_NAME]),
        key: 'action_process_msg',
      });
      onRefresh();
    })
    .catch(() => {
      hideLoading();
    });
}

/**
 * 批量删除
 */
async function onDeleteMore() {
  if (selectRow.value.length === 0) {
    await message.warning({
      content: $t('page.common.deleteMoreTip'),
      key: 'action_process_msg',
    });
    return;
  }

  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting'),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteDbTableApi({
    table: selectRow.value,
  })
    .then(() => {
      message.success({
        content: $t('ui.actionMessage.deleteSuccess'),
        key: 'action_process_msg',
      });
      onRefresh();
    })
    .catch(() => {
      hideLoading();
    });
}

/**
 * 刷新
 */
function onRefresh() {
  gridApi.query();
  selectRow.value = [];
  gridApi.grid.clearCheckboxRow();
}
</script>
<template>
  <Page
    :title="$t('safeguard.database.menuTitle')"
    :description="$t('safeguard.database.pageDesc')"
  >
    <FormDrawer @success="onRefresh" />
    <Grid :table-title="$t('safeguard.database.listTitle')">
      <template #opAction="{ row }">
        <CdyunTableAction
          color="primary"
          :actions="[
            {
              text: $t('common.edit'),
              onClick: () => onEdit(row),
              ifShow: () => {
                return hasAccessByCodes([$code('safeguard.database.update')]);
              },
            },
            {
              text: $t('common.delete'),
              color: 'red',
              alertConfirm: {
                title: $t('page.common.alertConfirmTips'),
                content: $t('ui.actionMessage.deleteConfirm', [row.TABLE_NAME]),
                confirm: () => onDelete(row),
              },
              ifShow: () => {
                return hasAccessByCodes([$code('safeguard.database.delete')]);
              },
            },
          ]"
        />
      </template>
      <template #toolbar-tools>
        <Space>
          <Button
            type="primary"
            @click="onCreate"
            v-if="hasAccessByCodes([$code('safeguard.database.add')])"
          >
            <Plus class="size-4" />
            {{ $t('common.create') }}
          </Button>
          <Button
            danger
            :disabled="selectRow.length === 0"
            type="default"
            @click="onDeleteMore"
            v-if="hasAccessByCodes([$code('safeguard.database.delete')])"
          >
            <Trash class="size-3" />
            {{ $t('common.delete') }}
          </Button>
        </Space>
      </template>
    </Grid>
  </Page>
</template>
