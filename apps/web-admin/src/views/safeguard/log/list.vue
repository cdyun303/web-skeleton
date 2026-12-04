<script lang="ts" setup>
import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { SafeguardType } from '#/api';

import { ref } from 'vue';

import { useAccess } from '@vben/access';
import { Page, useVbenDrawer } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { useCode } from '@cdyun/hooks';
import { Button, message } from 'antdv-next';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteSafeguardLogsApi, getSafeguardLogsListApi } from '#/api';

import { useColumns } from './data';
import Form from './modules/form.vue';

const { hasAccessByCodes } = useAccess();

const { $code } = useCode();
const selectRow = ref<string[]>([]);

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});
const [Grid, gridApi] = useVbenVxeGrid({
  gridEvents: {
    checkboxChange: () => {
      getSelectEvent();
    },
    checkboxAll: () => {
      getSelectEvent();
    },
  },
  gridOptions: {
    columns: useColumns(onActionClick),
    height: 'auto',
    keepSource: true,
    pagerConfig: {
      pageSize: 12,
    },
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getSafeguardLogsListApi({
            page: page.currentPage,
            limit: page.pageSize,
            ...formValues,
          });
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
      'refresh-options': { code: 'query', queryMethod: () => onRefresh() },
      search: true,
      zoom: true,
    },
  } as VxeTableGridOptions<SafeguardType.UserLog>,
});

/**
 * 获取选中数据
 */
function getSelectEvent() {
  if (gridApi.grid) {
    selectRow.value = gridApi.grid.getCheckboxRecords().map((item) => {
      return item.id;
    });
  }
}

function onActionClick(e: OnActionClickParams<SafeguardType.UserLog>) {
  switch (e.code) {
    case 'show': {
      onShow(e.row);
      break;
    }
  }
}

function onShow(row: SafeguardType.UserLog) {
  formDrawerApi.setData(row).open();
}

/**
 * 刷新
 */
function onRefresh() {
  gridApi.query();
  selectRow.value = [];
  gridApi.grid.clearCheckboxRow();
}

async function onDelete() {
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
  gridApi.setLoading(true);

  await deleteSafeguardLogsApi({
    id: selectRow.value,
  })
    .then(async () => {
      await message.success({
        content: $t('ui.actionMessage.deleteSuccess'),
        key: 'action_process_msg',
      });
      onRefresh();
    })
    .finally(() => {
      gridApi.setLoading(false);
      hideLoading();
    });
}
</script>

<template>
  <Page
    :description="$t('safeguard.log.pageDesc')"
    :title="$t('safeguard.log.menuTitle')"
    auto-content-height
  >
    <FormDrawer />
    <Grid>
      <template #toolbar-tools>
        <Button
          type="primary"
          @click="onDelete"
          v-if="hasAccessByCodes([$code('safeguard.log.delete')])"
        >
          {{ $t('page.common.deleteMore') }}
        </Button>
      </template>
    </Grid>
  </Page>
</template>
