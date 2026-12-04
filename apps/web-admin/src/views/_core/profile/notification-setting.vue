<script lang="ts" setup>
import type { MockDataType } from '@cdyun/hooks';

import type { ProfileType } from '#/api';

import { onMounted, reactive, ref } from 'vue';

import { useAccess } from '@vben/access';
import { Page, useVbenDrawer } from '@vben/common-ui';

import { useCode, useMock } from '@cdyun/hooks';
import { Button, message, Popconfirm, Table, TypographyText } from 'antdv-next';

import { deleteProfileNoticeApi, getProfileNoticeApi } from '#/api';
import { $t } from '#/locales';

import { useNoticeColumns } from './data';
import Form from './modules/form.vue';
const { hasAccessByCodes } = useAccess();

const { $code } = useCode();

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const columns = useNoticeColumns();

const { listData, getTableDataByPage, deleteRecord } = useMock();
const dataSource = ref<Array<ProfileType.UserNotice>>([]);
const loading = ref(false);

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  simple: true,
  showSizeChanger: false,
  showLessItems: false,
});
// 获取数据
const fetchData = async () => {
  loading.value = true;
  const { current, pageSize } = pagination;
  await getTableDataByPage({
    page: current,
    pageSize,
  })
    .then((res) => {
      dataSource.value = res.items;
      pagination.total = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
};
// 分页、排序、筛选变化时触发
const handleTableChange = async (pager: any) => {
  pagination.current = pager.current;
  pagination.pageSize = pager.pageSize;
  fetchData();
};
// 查看
function handleEdit(record: any) {
  formDrawerApi.setData(record).open();
  dataSource.value = dataSource.value.map((item) => {
    if (item.id === record.id) {
      item.status = 0;
    }
    return item;
  });
}
// 删除
function handleDelete(key: string) {
  deleteProfileNoticeApi({ id: [key] }).then(async () => {
    await deleteRecord([key]);
    await fetchData();
    await message.success($t('ui.actionMessage.deleteSuccess'));
  });
}
onMounted(async () => {
  await getProfileNoticeApi({ limit: 500 }).then((res) => {
    listData.value = res as unknown as MockDataType[];
  });
  await fetchData();
});
</script>

<template>
  <Page auto-content-height>
    <FormDrawer @success="fetchData" />
    <div class="p-4">
      <Table
        size="medium"
        :columns="columns"
        :data-source="dataSource"
        :pagination="pagination"
        :loading="loading"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <TypographyText type="success" v-if="record.status === 1">
              {{ $t('profile.notice.enabled') }}
            </TypographyText>
            <TypographyText v-else>
              {{ $t('profile.notice.disabled') }}
            </TypographyText>
          </template>
          <template v-if="column.key === 'action'">
            <Button
              type="link"
              size="small"
              @click="handleEdit(record)"
              v-if="hasAccessByCodes([$code('profile.notice.detail')])"
            >
              {{ $t('ui.actionTitle.view') }}
            </Button>
            <Popconfirm
              :title="$t('ui.actionMessage.deleteConfirm', [])"
              @confirm="handleDelete(record.id)"
              v-if="hasAccessByCodes([$code('profile.notice.delete')])"
            >
              <Button danger type="link" size="small">
                {{ $t('ui.actionTitle.delete') }}
              </Button>
            </Popconfirm>
          </template>
        </template>
      </Table>
    </div>
  </Page>
</template>
