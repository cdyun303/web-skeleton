<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SafeguardType } from '#/api';

import { computed, ref } from 'vue';

import { useAccess } from '@vben/access';
import { useVbenDrawer, useVbenModal } from '@vben/common-ui';

import { useCode } from '@cdyun/hooks';
import { Plus, Trash } from '@cdyun/icons';
import { Button, message, Space } from 'antdv-next';

import { CdyunTableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deleteConfigOptionApi,
  deleteMoreConfigOptionApi,
  getConfigOptionApi,
} from '#/api';
import { $t } from '#/locales';

import { useConfigOptionColumns } from './data';
import Form from './modules/form.vue';
const emit = defineEmits(['success']);

const { hasAccessByCodes } = useAccess();

const { $code } = useCode();

const configId = ref<string>('');
const selectRow = ref<string[]>([]);

const [FormModal, modalApi] = useVbenModal({
  connectedComponent: Form,
});

const [Grid, gridApi] = useVbenVxeGrid<SafeguardType.ConfigOptionRow>({
  gridEvents: {
    checkboxChange: () => {
      getSelectEvent();
    },
    checkboxAll: () => {
      getSelectEvent();
    },
  },
  gridOptions: {
    columns: useConfigOptionColumns(),
    border: 'outer',
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }) => {
          return await getConfigOptionApi({
            page: page.currentPage,
            limit: page.pageSize,
            config_id: configId.value,
            order: 'asc',
            field: 'order',
          });
        },
      },
    },
    checkboxConfig: {
      checkMethod: ({ row }) => {
        return Number(row.is_system) !== 1;
      },
    },
  } as VxeTableGridOptions<SafeguardType.ConfigOptionRow>,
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
 * 创建
 */
function onCreate() {
  const obj = {
    id: '',
    config_id: configId.value,
    field: '',
    label: '',
  };
  modalApi.setData(obj).open();
}

/**
 * 编辑
 */
async function onEdit(row: SafeguardType.ConfigOptionRow) {
  modalApi.setData(row).open();
}

/**
 * 删除
 */
async function onDelete(row: SafeguardType.ConfigOptionRow) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [row.name]),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteConfigOptionApi(row.id)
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
  deleteMoreConfigOptionApi({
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

const [Drawer, drawerApi] = useVbenDrawer<string>({
  destroyOnClose: true,
  footer: false,
  closeOnClickModal: false,
  closeOnPressEscape: false,
  async onOpenChange(isOpen) {
    if (isOpen) {
      configId.value = drawerApi.getData() || '';
    }
  },
});

defineExpose({ drawerApi });
const getDrawerTitle = computed(() => $t('safeguard.configOption.menuTitle'));
</script>

<template>
  <Drawer class="w-full max-w-2/3" :title="getDrawerTitle">
    <FormModal @success="onRefresh" />
    <Grid>
      <template #opAction="{ row }">
        <CdyunTableAction
          color="primary"
          :actions="[
            {
              text: $t('common.edit'),
              onClick: () => onEdit(row),
              ifShow: () => {
                return (
                  hasAccessByCodes([$code('safeguard.configOption.update')]) &&
                  Number(row?.is_system) !== 1
                );
              },
            },
            {
              text: $t('common.delete'),
              color: 'red',
              alertConfirm: {
                title: $t('page.common.alertConfirmTips'),
                content: $t('ui.actionMessage.deleteConfirm', [row.label]),
                confirm: () => onDelete(row),
              },
              ifShow: () => {
                return (
                  hasAccessByCodes([$code('safeguard.configOption.delete')]) &&
                  Number(row?.is_system) !== 1
                );
              },
            },
          ]"
        />
      </template>
      <template #toolbar-actions>
        <Space>
          <Button
            type="primary"
            @click="onCreate"
            v-if="
              hasAccessByCodes([$code('safeguard.configOption.add')]) &&
              configId
            "
          >
            <Plus class="size-5" />
            {{ $t('ui.actionTitle.create') }}
          </Button>
          <Button
            danger
            :disabled="selectRow.length === 0"
            type="default"
            @click="onDeleteMore"
            v-if="
              hasAccessByCodes([$code('safeguard.configOption.delete')]) &&
              configId
            "
          >
            <Trash class="size-3" />
            {{ $t('ui.actionTitle.delete') }}
          </Button>
        </Space>
      </template>
    </Grid>
  </Drawer>
</template>
