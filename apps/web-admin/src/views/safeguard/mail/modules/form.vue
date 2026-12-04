<!-- eslint-disable vue/no-v-html -->
<script lang="ts" setup>
import type { SafeguardType } from '#/api';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Descriptions, DescriptionsItem } from 'antdv-next';

const formData = ref<SafeguardType.MailRow>();

const [Drawer, drawerApi] = useVbenDrawer<SafeguardType.MailRow>({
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
      <DescriptionsItem :label="$t('safeguard.mail.gateway')">
        {{ setInfoDefault(formData?.gateway) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.mail.from')">
        {{ setInfoDefault(formData?.from) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.mail.email')">
        {{ setInfoDefault(formData?.email) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.mail.code')">
        {{ setInfoDefault(formData?.code) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.mail.content')">
        <pre class="bg-gray-200 rounded-lg p-2">{{
          setInfoDefault(formData?.content)
        }}</pre>
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.mail.status')">
        {{ setInfoDefault(formData?.status) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.mail.response')">
        {{ setInfoDefault(formData?.response) }}
      </DescriptionsItem>
      <DescriptionsItem :label="$t('safeguard.mail.createAt')">
        {{ setInfoDefault(formData?.create_at) }}
      </DescriptionsItem>
    </Descriptions>
  </Drawer>
</template>
