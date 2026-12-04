<script lang="ts" setup>
import type { SafeguardType } from '#/api';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Descriptions, DescriptionsItem } from 'antdv-next';

const formData = ref<SafeguardType.UserLog>();

const [Drawer, drawerApi] = useVbenDrawer<SafeguardType.UserLog>({
  destroyOnClose: true,
  footer: false,
  class: 'w-[680px]',
  onOpenChange(isOpen) {
    if (isOpen) {
      formData.value = drawerApi.getData();
    }
  },
});

const getDrawerTitle = computed(() =>
  $t('ui.actionTitle.view', [$t('safeguard.log.sectionTitle')]),
);

const setInfoDefault = (
  value: number | string | undefined,
  default_value?: string,
) => {
  if (value) {
    return value;
  }
  return default_value || ' - ';
};
</script>
<template>
  <Drawer :title="getDrawerTitle">
    <Descriptions label-placement="left" :column="1" size="small" bordered>
      <DescriptionsItem :label="$t('page.common.id')">
        {{ setInfoDefault(formData?.id) }}
      </DescriptionsItem>
      <DescriptionsItem
        :label="$t('safeguard.log.username')"
        v-if="formData?.user"
      >
        {{ setInfoDefault(formData?.user.username) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.log.userOperation')">
        {{
          setInfoDefault(
            formData?.title
              .split(',')
              .map((item: any) => {
                return $t(item);
              })
              .join(' - '),
          )
        }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.log.plugin')">
        {{ setInfoDefault(formData?.plugin) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.log.appName')">
        {{ setInfoDefault(formData?.module) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.log.controller')">
        {{ setInfoDefault(formData?.controller) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.log.action')">
        {{ setInfoDefault(formData?.action) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.log.method')">
        {{ setInfoDefault(formData?.method) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.log.url')">
        {{ setInfoDefault(formData?.url) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.log.param')">
        {{ setInfoDefault(formData?.param) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.log.content')">
        {{ setInfoDefault(formData?.content) }}
      </DescriptionsItem>
      <DescriptionsItem label="UserAgent">
        {{ setInfoDefault(formData?.user_agent) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('page.common.ip')">
        {{ setInfoDefault(formData?.ip) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('page.common.browser')">
        {{ setInfoDefault(formData?.browser) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('page.common.os')">
        {{ setInfoDefault(formData?.os) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('page.common.createTime')">
        {{ setInfoDefault(formData?.create_at) }}
      </DescriptionsItem>
    </Descriptions>
  </Drawer>
</template>
