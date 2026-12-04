<script lang="ts" setup>
import type { MockDataType } from '@cdyun/hooks';

import { onMounted, reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { useMock } from '@cdyun/hooks';
import { Table } from 'antdv-next';

import { getProfileLogsApi } from '#/api';

import { useLogColumns } from './data';
const columns = useLogColumns();

const { listData, getTableDataByPage } = useMock();
const dataSource = ref([]);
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
onMounted(async () => {
  await getProfileLogsApi({ limit: 500 }).then((res) => {
    listData.value = res as unknown as MockDataType[];
  });
  await fetchData();
});
</script>

<template>
  <Page :description="$t('profile.log.pageDesc')" auto-content-height>
    <div class="p-4">
      <Table
        size="medium"
        :columns="columns"
        :data-source="dataSource"
        :pagination="pagination"
        :loading="loading"
        @change="handleTableChange"
      />
    </div>
  </Page>
</template>
