<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SafeguardType } from '#/api';

import { ref } from 'vue';

import { useAccess } from '@vben/access';
import { Page, useVbenDrawer } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { useCode } from '@cdyun/hooks';
import { Mail, Trash } from '@cdyun/icons';
import { Button, Input, message, Space, Tag } from 'antdv-next';

import { CdyunTableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteMailApi, getMailListApi, sendMailApi } from '#/api';

import { useColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

const { hasAccessByCodes } = useAccess();

const { $code } = useCode();

const selectRow = ref<string[]>([]);

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const [Grid, gridApi] = useVbenVxeGrid<SafeguardType.MailRow>({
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
          return await getMailListApi({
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
  } as VxeTableGridOptions<SafeguardType.MailRow>,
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

/**
 * 编辑
 */
async function onShow(row: SafeguardType.MailRow) {
  formDrawerApi.setData(row).open();
}

/**
 * 删除
 */
async function onDelete(row: SafeguardType.MailRow) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [row.id]),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteMailApi({
    id: row.id,
  })
    .then(() => {
      message.success({
        content: $t('ui.actionMessage.deleteSuccess', [row.id]),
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
  deleteMailApi({
    id: selectRow.value,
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

const testEmail = ref<string>();

const sendLoading = ref<boolean>(false);
function onTestSend() {
  sendLoading.value = true;
  if (!testEmail.value) {
    message.warning({
      content: $t('safeguard.mail.sendInputPlaceholder'),
      key: 'action_process_msg',
    });
    sendLoading.value = false;
    return false;
  }

  sendMailApi({
    email: testEmail.value,
  })
    .then(() => {
      message.success($t('ui.actionMessage.operationSuccess'));
      onRefresh();
    })
    .finally(() => {
      sendLoading.value = false;
    });
}
</script>
<template>
  <Page :title="$t('safeguard.mail.menuTitle')">
    <template
      #description
      v-if="hasAccessByCodes([$code('safeguard.mail.send')])"
    >
      <div class="flex justify-end">
        <Space>
          <Input
            :allow-clear="true"
            class="w-[360px]"
            v-model:value="testEmail"
            :placeholder="$t('safeguard.mail.sendInputPlaceholder')"
          />

          <Button type="primary" @click="onTestSend" :loading="sendLoading">
            <Mail class="size-3" />
            {{ $t('safeguard.mail.sendBtn') }}
          </Button>
        </Space>
      </div>
    </template>
    <FormDrawer @success="onRefresh" />
    <Grid :table-title="$t('safeguard.mail.listTitle')">
      <template #status="{ row }">
        <Tag
          variant="outlined"
          :color="row.status === 'success' ? '#67c23a' : '#f56c6c'"
        >
          {{ row.status }}
        </Tag>
      </template>
      <template #opAction="{ row }">
        <CdyunTableAction
          color="primary"
          :actions="[
            {
              text: $t('common.detail'),
              onClick: () => onShow(row),
            },
            {
              text: $t('common.delete'),
              color: 'red',
              alertConfirm: {
                title: $t('page.common.alertConfirmTips'),
                content: $t('ui.actionMessage.deleteConfirm', [row.id]),
                confirm: () => onDelete(row),
              },
              ifShow: () => {
                return hasAccessByCodes([$code('safeguard.mail.delete')]);
              },
            },
          ]"
        />
      </template>
      <template #toolbar-tools>
        <Space>
          <Button
            danger
            :disabled="selectRow.length === 0"
            type="default"
            @click="onDeleteMore"
            v-if="hasAccessByCodes([$code('safeguard.mail.delete')])"
          >
            <Trash class="size-3" />
            {{ $t('common.delete') }}
          </Button>
        </Space>
      </template>
    </Grid>
  </Page>
</template>
