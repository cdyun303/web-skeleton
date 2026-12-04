<script lang="ts" setup>
import type { TableProps } from 'antdv-next';

import type { SafeguardType } from '#/api/safeguard';

import { onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { CardTitle } from '@cdyun/ui';
import { Descriptions, DescriptionsItem, Progress, Table } from 'antdv-next';

import { getMonitorApi } from '#/api/safeguard';

const diskData = ref<Array<SafeguardType.MonitorDisk>>();
const memoryData = ref<SafeguardType.MonitorMemory>();
const phpEnvData = ref<SafeguardType.MonitorPhpEnv>();

const diskColumn: TableProps<SafeguardType.MonitorDisk>['columns'] = [
  {
    title: $t('safeguard.monitor.diskFilesystem'),
    dataIndex: 'filesystem',
    key: 'filesystem',
    width: '20%',
  },
  {
    title: $t('safeguard.monitor.diskSize'),
    dataIndex: 'size',
    key: 'size',
    width: '12%',
  },
  {
    title: $t('safeguard.monitor.diskUsed'),
    dataIndex: 'used',
    key: 'used',
    width: '12%',
  },
  {
    title: $t('safeguard.monitor.diskAvailable'),
    dataIndex: 'available',
    key: 'available',
    width: '12%',
  },
  {
    title: $t('safeguard.monitor.diskUsePercentage'),
    dataIndex: 'use_percentage',
    key: 'use_percentage',
  },
  {
    title: $t('safeguard.monitor.diskMountedOn'),
    dataIndex: 'mounted_on',
    key: 'mounted_on',
    width: '20%',
  },
];

const setInfoDefault = (
  value: number | string | undefined,
  default_value?: number | string,
) => {
  if (value) {
    return value;
  }
  return default_value || ' - ';
};

const toNumber = (value: string | undefined, defaultValue: number = 0) => {
  if (!value) {
    return defaultValue;
  }
  return Number.parseFloat(value);
};
onMounted(async () => {
  const { disk, memory, phpEnv } = await getMonitorApi();
  diskData.value = disk;
  memoryData.value = memory;
  phpEnvData.value = phpEnv;
});
</script>
<template>
  <Page :title="$t('safeguard.monitor.menuTitle')">
    <div class="bg-card mb-4 p-4 rounded-lg">
      <CardTitle :title="$t('safeguard.monitor.memoryTitle')" />
      <div class="flex justify-center items-center mt-4">
        <div class="w-2/3">
          <Descriptions
            label-placement="left"
            :column="1"
            size="small"
            bordered
            :classes="{
              label: 'w-2/9',
            }"
          >
            <DescriptionsItem :label="$t('safeguard.monitor.memoryTotal')">
              {{ setInfoDefault(memoryData?.total) }}
            </DescriptionsItem>
            <DescriptionsItem :label="$t('safeguard.monitor.memoryUsed')">
              {{ setInfoDefault(memoryData?.used) }}
            </DescriptionsItem>
            <DescriptionsItem :label="$t('safeguard.monitor.memoryPhp')">
              {{ setInfoDefault(memoryData?.php) }}
            </DescriptionsItem>
            <DescriptionsItem :label="$t('safeguard.monitor.memoryFree')">
              {{ setInfoDefault(memoryData?.free) }}
            </DescriptionsItem>
            <DescriptionsItem :label="$t('safeguard.monitor.memoryRate')">
              {{ setInfoDefault(memoryData?.rate) }}
            </DescriptionsItem>
          </Descriptions>
        </div>
        <div class="w-1/3 flex flex-col justify-center items-center">
          <Progress
            type="circle"
            :percent="toNumber(memoryData?.raw.rate, 0)"
          />
          <div class="mt-4">{{ $t('safeguard.monitor.memoryRateTitle') }}</div>
        </div>
      </div>
    </div>
    <div class="bg-card mb-4 p-4 rounded-lg">
      <CardTitle :title="$t('safeguard.monitor.phpEnvTitle')" />
      <div class="mt-4">
        <Descriptions
          label-placement="left"
          :column="3"
          size="small"
          bordered
          :classes="{
            label: 'w-1/9',
          }"
        >
          <DescriptionsItem :label="$t('safeguard.monitor.phpEnvPhpVersion')">
            {{ setInfoDefault(phpEnvData?.php_version) }}
          </DescriptionsItem>
          <DescriptionsItem :label="$t('safeguard.monitor.phpEnvOs')">
            {{ setInfoDefault(phpEnvData?.os) }}
          </DescriptionsItem>
          <DescriptionsItem :label="$t('safeguard.monitor.phpEnvProjectPath')">
            {{ setInfoDefault(phpEnvData?.project_path) }}
          </DescriptionsItem>
          <DescriptionsItem :label="$t('safeguard.monitor.phpEnvMemoryLimit')">
            {{ setInfoDefault(phpEnvData?.memory_limit) }}
          </DescriptionsItem>
          <DescriptionsItem
            :label="$t('safeguard.monitor.phpEnvMaxExecutionTime')"
          >
            {{ setInfoDefault(phpEnvData?.max_execution_time) }}
          </DescriptionsItem>
          <DescriptionsItem
            :label="$t('safeguard.monitor.phpEnvErrorReporting')"
          >
            {{ setInfoDefault(phpEnvData?.error_reporting) }}
          </DescriptionsItem>
          <DescriptionsItem
            :label="$t('safeguard.monitor.phpEnvDisplayErrors')"
          >
            {{ setInfoDefault(phpEnvData?.display_errors) }}
          </DescriptionsItem>
          <DescriptionsItem
            :label="$t('safeguard.monitor.phpEnvUploadMaxFilesize')"
          >
            {{ setInfoDefault(phpEnvData?.upload_max_filesize) }}
          </DescriptionsItem>
          <DescriptionsItem :label="$t('safeguard.monitor.phpEnvPostMaxSize')">
            {{ setInfoDefault(phpEnvData?.post_max_size) }}
          </DescriptionsItem>
          <DescriptionsItem
            :label="$t('safeguard.monitor.phpEnvExtensionDir')"
            :span="3"
          >
            {{ setInfoDefault(phpEnvData?.extension_dir) }}
          </DescriptionsItem>
          <DescriptionsItem
            :label="$t('safeguard.monitor.phpEnvLoadedExtensions')"
            :span="3"
          >
            {{ setInfoDefault(phpEnvData?.loaded_extensions) }}
          </DescriptionsItem>
        </Descriptions>
      </div>
    </div>
    <div class="bg-card mb-4 p-4 rounded-lg">
      <CardTitle :title="$t('safeguard.monitor.diskTitle')" />
      <div class="mt-4">
        <Table size="medium" :columns="diskColumn" :data-source="diskData">
          <template #bodyCell="{ column, text }">
            <template v-if="column.key === 'use_percentage'">
              <Progress class="pr-10" :percent="toNumber(text, 0)" />
            </template>
          </template>
        </Table>
      </div>
    </div>
  </Page>
</template>
