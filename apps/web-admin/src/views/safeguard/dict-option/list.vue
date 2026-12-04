<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SafeguardType } from '#/api';

import { ref, watch } from 'vue';

import { useAccess } from '@vben/access';
import { useVbenModal } from '@vben/common-ui';

import { useCode } from '@cdyun/hooks';
import { Plus, Trash } from '@cdyun/icons';
import { Button, message, Space, Tag } from 'antdv-next';

import { CdyunTableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deleteDictOptionApi,
  deleteMoreDictOptionApi,
  getDictOptionListApi,
} from '#/api';
import { $t } from '#/locales';

import { useGaridColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

interface Props {
  dictId?: number | string;
}
defineOptions({
  name: 'DictOption',
});

const props = withDefaults(defineProps<Props>(), {
  dictId: '',
});

const emit = defineEmits(['success']);

const { hasAccessByCodes } = useAccess();

const { $code } = useCode();

const selectRow = ref<string[]>([]);

const [FormModal, modalApi] = useVbenModal({
  connectedComponent: Form,
});

const [Grid, gridApi] = useVbenVxeGrid<SafeguardType.DictOptionRow>({
  formOptions: {
    schema: useGridFormSchema(),
    submitOnChange: false,
    showCollapseButton: false,
    wrapperClass: 'grid-cols-1 md:grid-cols-3',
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
    columns: useGaridColumns(),
    border: 'outer',
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getDictOptionListApi({
            page: page.currentPage,
            limit: page.pageSize,
            dict_id: props.dictId,
            order: 'asc',
            ...formValues,
          });
        },
      },
    },
    checkboxConfig: {
      checkMethod: ({ row }) => {
        return Number(row.is_system) !== 1;
      },
    },
  } as VxeTableGridOptions<SafeguardType.DictOptionRow>,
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
    dict_id: String(props.dictId),
    label: '',
    value: '',
  };
  modalApi.setData(obj).open();
}

/**
 * 编辑
 */
async function onEdit(row: SafeguardType.DictOptionRow) {
  modalApi.setData(row).open();
}

/**
 * 删除
 */
async function onDelete(row: SafeguardType.DictOptionRow) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [row.name]),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteDictOptionApi(row.id)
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
  deleteMoreDictOptionApi({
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

watch(props, (value) => {
  if (!value) {
    return;
  }
  onRefresh();
});
</script>

<template>
  <FormModal @success="onRefresh" />
  <Grid>
    <template #label="{ row }">
      <Tag variant="outlined" :color="row.color">
        {{ row.label }}
      </Tag>
    </template>
    <template #opAction="{ row }">
      <CdyunTableAction
        color="primary"
        :actions="[
          {
            text: $t('common.edit'),
            onClick: () => onEdit(row),
            ifShow: () => {
              return (
                hasAccessByCodes([$code('safeguard.dictOption.update')]) &&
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
                hasAccessByCodes([$code('safeguard.dictOption.delete')]) &&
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
            hasAccessByCodes([$code('safeguard.dictOption.add')]) &&
            props.dictId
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
            hasAccessByCodes([$code('safeguard.dictOption.delete')]) &&
            props.dictId
          "
        >
          <Trash class="size-3" />
          {{ $t('ui.actionTitle.delete') }}
        </Button>
      </Space>
    </template>
  </Grid>
</template>
