<script lang="ts" setup>
import type { ProfileType } from '#/api';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { TypographyParagraph, TypographyTitle } from 'antdv-next';

import { readProfileNoticeApi } from '#/api';
const emits = defineEmits(['success']);

const formData = ref<ProfileType.UserNotice>();

const [Drawer, drawerApi] = useVbenDrawer<ProfileType.UserNotice>({
  destroyOnClose: true,
  footer: false,
  class: 'w-[680px]',
  onOpenChange(isOpen) {
    if (isOpen) {
      const data = drawerApi.getData();
      formData.value = data;
      if (data?.id && data?.id !== null) {
        readProfileNoticeApi({ id: [data.id] });
      }
    }
  },
  onClosed() {
    emits('success');
  },
});

const getDrawerTitle = computed(() => $t('common.detail'));

const setInfoDefault = (value: string | undefined, default_value?: string) => {
  if (value) {
    return value;
  }
  return default_value || '-';
};
</script>
<template>
  <Drawer :title="getDrawerTitle">
    <div class="px-10 py-5">
      <TypographyTitle :level="3" style="text-align: center">
        {{ setInfoDefault(formData?.title) }}
      </TypographyTitle>
      <TypographyParagraph style="text-align: right">
        {{ setInfoDefault(formData?.create_at) }}
      </TypographyParagraph>
      <TypographyParagraph>
        {{ setInfoDefault(formData?.content) }}
      </TypographyParagraph>
    </div>
  </Drawer>
</template>
