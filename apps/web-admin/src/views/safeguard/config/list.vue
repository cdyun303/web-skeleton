<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SafeguardType } from '#/api';

import { defineAsyncComponent, h, ref } from 'vue';

import { useAccess } from '@vben/access';
import { Page, useVbenDrawer, useVbenModal } from '@vben/common-ui';

import { useCode } from '@cdyun/hooks';
import { Edit, Plus, Settings, Trash } from '@cdyun/icons';
import { CardTitle } from '@cdyun/ui';
import { Empty, message, Pagination } from 'antdv-next';

import { CdyunTableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deleteSafeguardSystemConfigApi,
  getSafeguardSystemConfigApi,
} from '#/api';
import { $t } from '#/locales';

import ConfigOption from '../config-option/list.vue';
import { useConfigColumns } from './data';
import Form from './modules/form.vue';

const OptionsForm = defineAsyncComponent(
  () => import('./modules/options-form.vue'),
);

const { hasAccessByCodes } = useAccess();

const { $code } = useCode();

const selectRow = ref<null | SafeguardType.ConfigRow>(null);

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: ConfigOption,
  destroyOnClose: true,
  onClosed: () => {
    onRefresh();
  },
});

const PAGE_SIZE = 10;

const [Grid, gridApi] = useVbenVxeGrid<SafeguardType.ConfigRow>({
  gridEvents: {
    radioChange: ({ row }: { row: SafeguardType.ConfigRow }) => {
      selectRow.value = row;
    },
  },
  gridOptions: {
    columns: useConfigColumns(),
    border: 'inner',
    height: 'auto',
    minHeight: 360,
    keepSource: true,
    pagerConfig: {
      pageSize: PAGE_SIZE,
      layouts: ['PageCount'],
      slots: {
        pageCount: 'pagerPageCount',
      },
    },
    proxyConfig: {
      ajax: {
        query: async ({ page }) => {
          return await getSafeguardSystemConfigApi({
            page: page.currentPage,
            limit: page.pageSize,
            order: 'asc',
          });
        },
      },
    },
  } as VxeTableGridOptions<SafeguardType.ConfigRow>,
});

/**
 * 分页跳转：同步 vxe-grid 页码并重新查询
 */
async function onPageChange(currentPage: number) {
  await gridApi.grid.setCurrentPage(currentPage);
  await onRefresh();
}

/**
 * 打开配置Option列表
 */
async function openConfigOptionDrawer() {
  if (!selectRow.value) {
    await message.warning({
      content: $t('safeguard.config.noConfigSelectTps'),
      key: 'action_process_msg',
    });
    return false;
  }
  formDrawerApi.setData(selectRow.value.id).open();
}

/**
 * 创建
 */
function onCreate() {
  formModalApi.setData(null).open();
}

/**
 * 编辑
 */
async function onEdit() {
  if (!selectRow.value) {
    await message.warning({
      content: $t('safeguard.config.noConfigSelectTps'),
      key: 'action_process_msg',
    });
    return;
  }
  formModalApi.setData(selectRow.value).open();
}

/**
 * 删除
 */
async function onDelete() {
  if (!selectRow.value) {
    await message.warning({
      content: $t('safeguard.config.noConfigSelectTps'),
      key: 'action_process_msg',
    });
    return false;
  }
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [selectRow.value.name]),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteSafeguardSystemConfigApi(selectRow.value.id)
    .then(() => {
      message.success({
        content: $t('ui.actionMessage.deleteSuccess', [selectRow.value?.name]),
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
  selectRow.value = null;
  gridApi.grid.clearRadioRow();
}
</script>
<template>
  <Page
    auto-content-height
    :title="$t('safeguard.config.menuTitle')"
    :description="$t('safeguard.config.pageDesc')"
  >
    <FormModal @success="onRefresh" />
    <FormDrawer @success="onRefresh" />
    <div class="md:flex md:h-full justify-between">
      <div class="xl:w-4/12 lg:w-5/12 md:w-6/12">
        <div class="bg-card py-2 px-2 h-full rounded-lg overflow-y-auto">
          <Grid :table-title="$t('safeguard.config.listTitle')">
            <template #pagerPageCount="{ currentPage, total }">
              <Pagination
                simple
                :current="currentPage"
                :page-size="PAGE_SIZE"
                :total="total"
                v-if="total > 0"
                @change="onPageChange"
              />
            </template>
            <template #toolbar-tools>
              <CdyunTableAction
                color="primary"
                type="solid"
                :actions="[
                  {
                    color: 'primary',
                    icon: h(Plus, null),
                    onClick: () => onCreate(),
                    ifShow: () => {
                      return hasAccessByCodes([$code('safeguard.config.add')]);
                    },
                  },
                  {
                    color: 'blue',
                    icon: h(Edit, null),
                    onClick: () => onEdit(),
                    ifShow: () => {
                      return (
                        hasAccessByCodes([$code('safeguard.config.update')]) &&
                        Number(selectRow?.is_system) !== 1
                      );
                    },
                  },
                  {
                    color: 'red',
                    icon: h(Trash, null),
                    alertConfirm: {
                      title: $t('page.common.alertConfirmTips'),
                      content: $t('ui.actionMessage.deleteConfirm'),
                      confirm: () => onDelete(),
                    },
                    ifShow: () => {
                      return (
                        hasAccessByCodes([$code('safeguard.config.delete')]) &&
                        Number(selectRow?.is_system) !== 1
                      );
                    },
                  },
                ]"
              />
            </template>
          </Grid>
        </div>
      </div>
      <div class="xl:w-8/12 lg:w-7/12 md:w-6/12 md:ml-3 md:mt-0 mt-3 w-full">
        <div class="bg-card py-4 px-2 h-full rounded-lg overflow-y-auto">
          <CardTitle
            action-align="right"
            class="px-2"
            :title="selectRow?.name || $t('safeguard.config.noConfig')"
          >
            <template #actions>
              <Settings
                class="size-5 cursor-pointer hover:text-primary"
                @click="openConfigOptionDrawer"
                v-if="hasAccessByCodes([$code('safeguard.configOption.list')])"
              />
            </template>
          </CardTitle>
          <template v-if="selectRow?.id">
            <OptionsForm
              :config-id="selectRow?.id"
              v-if="hasAccessByCodes([$code('safeguard.config.save_option')])"
            />
            <div class="bg-card py-20 h-full rounded-lg" v-else>
              <Empty :description="$t('page.common.noAuth')" />
            </div>
          </template>
          <div class="bg-card py-20 h-full rounded-lg" v-else>
            <Empty :description="$t('safeguard.dict.dictEmptyTips')" />
          </div>
        </div>
      </div>
    </div>
  </Page>
</template>
