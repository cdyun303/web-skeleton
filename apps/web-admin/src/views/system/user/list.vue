<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemType } from '#/api';

import { onMounted, ref, watch } from 'vue';

import { useAccess } from '@vben/access';
import { Page, Tree, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { useCode } from '@cdyun/hooks';
import { Button, InputSearch, message } from 'antdv-next';

import { CdyunTableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deleteSystemUserApi,
  getSystemDeptListApi,
  getSystemUserListApi,
} from '#/api';
import { $t } from '#/locales';

import { useColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

const { hasAccessByCodes } = useAccess();

const { $code } = useCode();

const deptList = ref<SystemType.SystemDept[]>([]);
const inputSearchValue = ref('');
const selectedDeptId = ref<string>('');

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
    submitOnChange: false,
    showCollapseButton: false,
    wrapperClass: 'grid-cols-1 md:grid-cols-3 lg:grid-cols-4',
    handleReset: async () => {
      inputSearchValue.value = '';
      selectedDeptId.value = '';
      await gridApi.formApi.reset();
      // 同步"最近提交值"，否则代理查询仍会带上重置前的搜索条件
      const formValues = await gridApi.formApi.getValues();
      gridApi.formApi.setLatestSubmissionValues(formValues);
      // reload 会回到第一页，query 会保留当前页码
      gridApi.reload();
    },
  },
  gridOptions: {
    columns: useColumns(),
    height: 'auto',
    keepSource: true,
    pagerConfig: {
      pageSize: 15,
    },
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getSystemUserListApi({
            page: page.currentPage,
            limit: page.pageSize,
            ...formValues,
            dept: selectedDeptId.value,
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
      'refresh-options': { code: 'query' },
      search: true,
      zoom: true,
    },
  } as VxeTableGridOptions<SystemType.SystemUser>,
});

function onEdit(row: SystemType.SystemUser) {
  let rolesIds: string[] = [];
  if (row.roles) {
    rolesIds = row.roles.map((item: any) => item.id);
  }
  let deptIds: string[] = [];
  if (row.dept) {
    deptIds = row.dept.map((item: any) => item.id);
  }

  formDrawerApi
    .setData({
      id: row.id,
      username: row.username,
      real_name: row.real_name,
      gender: row.gender,
      avatar: row.avatar,
      dept: deptIds,
      roles: rolesIds,
      status: row.status,
      remark: row.remark,
    })
    .open();
}

function onDelete(row: SystemType.SystemUser) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [row.username]),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteSystemUserApi(row.id)
    .then(() => {
      message.success({
        content: $t('ui.actionMessage.deleteSuccess', [row.username]),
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

async function loadDeptList() {
  try {
    const res = await getSystemDeptListApi();
    deptList.value = res;
  } catch (error) {
    console.error('Failed to load department list:', error);
  }
}

function selectDept(node: { value: SystemType.SystemDept }) {
  selectedDeptId.value = String(node.value.id);
  gridApi.query();
}

function searchDept(value: string) {
  if (!value) {
    loadDeptList();
    return;
  }
  const filtered = deptList.value.filter((dept) =>
    dept.name.toLowerCase().includes(value.toLowerCase()),
  );
  deptList.value = filtered;
}

onMounted(() => {
  loadDeptList();
});

watch(inputSearchValue, (value) => {
  searchDept(value);
});
</script>
<template>
  <Page auto-content-height>
    <FormDrawer @success="onRefresh" />

    <div class="lg:flex justify-between lg:h-full">
      <div class="lg:w-2/12">
        <div class="bg-card py-4 px-2 h-full rounded-lg overflow-y-auto">
          <InputSearch
            class="mb-3"
            v-model:value="inputSearchValue"
            :placeholder="$t('system.user.deptPlaceholder')"
          />
          <Tree
            select-all-label="全部部门"
            label-field="name"
            value-field="id"
            :get-node-class="() => 'pl-2'"
            :tree-data="deptList"
            :default-expanded-level="2"
            @select="selectDept"
          />
        </div>
      </div>
      <div class="lg:w-10/12 w-full lg:ml-3 lg:mt-0 mt-3">
        <div class="bg-card h-full">
          <Grid :table-title="$t('system.user.listTitle')">
            <template #opAction="{ row }">
              <CdyunTableAction
                color="primary"
                :actions="[
                  {
                    text: $t('common.edit'),
                    onClick: () => onEdit(row),
                    ifShow: () => {
                      return (
                        hasAccessByCodes([$code('system.user.delete')]) &&
                        row.show_toolbar
                      );
                    },
                  },
                  {
                    text: $t('common.delete'),
                    color: 'red',
                    alertConfirm: {
                      title: $t('page.common.alertConfirmTips'),
                      content: $t('ui.actionMessage.deleteConfirm', [
                        row.username,
                      ]),
                      confirm: () => onDelete(row),
                    },
                    ifShow: () => {
                      return (
                        hasAccessByCodes([$code('system.user.delete')]) &&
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
                v-if="hasAccessByCodes([$code('system.user.add')])"
              >
                <Plus class="size-5" />
                {{
                  $t('ui.actionTitle.create', [$t('system.user.sectionTitle')])
                }}
              </Button>
            </template>
          </Grid>
        </div>
      </div>
    </div>
  </Page>
</template>
