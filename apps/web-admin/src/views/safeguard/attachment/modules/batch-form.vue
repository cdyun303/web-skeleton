<script lang="ts" setup>
import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'antdv-next';

import { useVbenForm } from '#/adapter/form';
import { batchUpdateAttachmentApi } from '#/api';
import { $t } from '#/locales';

import { useBatchSchema } from '../data';

const emit = defineEmits(['success']);
const ids = ref<Array<string>>();

const [Form, formApi] = useVbenForm({
  schema: useBatchSchema(),
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal<Array<string> | null>({
  onConfirm: onSubmit,
  destroyOnClose: true,
  bordered: false,
  fullscreenButton: false,
  closeOnClickModal: false,
  closeOnPressEscape: false,
  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData();
      if (data) {
        ids.value = data;
        formApi.setState({ schema: useBatchSchema() });
      } else {
        ids.value = undefined;
        formApi.reset();
      }
    }
  },
});

defineExpose({ modalApi });

async function onSubmit() {
  const { valid } = await formApi.validate();
  if (valid) {
    modalApi.lock();
    const data = await formApi.getValues();
    try {
      if (ids.value) {
        await batchUpdateAttachmentApi({
          ...data,
          ids: ids.value,
        });
      }
      message.success($t('ui.actionMessage.operationSuccess'));
      modalApi.close();
      emit('success');
    } finally {
      modalApi.unlock();
    }
  }
}

const getDrawerTitle = computed(() =>
  $t('page.common.move', [$t('safeguard.attachment.sectionTitle')]),
);
</script>

<template>
  <Modal class="w-full max-w-160">
    <template #title>
      <div class="font-normal">{{ getDrawerTitle }}</div>
    </template>
    <Form class="mx-4 py-4 pr-10" />
  </Modal>
</template>
