<script lang="ts" setup>
import type { SafeguardType } from '#/api';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'antdv-next';

import { useVbenForm } from '#/adapter/form';
import {
  addSafeguardSystemConfigApi,
  updateSafeguardSystemConfigApi,
} from '#/api';
import { $t } from '#/locales';

import { useConfigSchema } from '../data';

const emit = defineEmits(['success']);
const formData = ref<SafeguardType.ConfigRow>();

const [Form, formApi] = useVbenForm({
  schema: useConfigSchema(),
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal<null | SafeguardType.ConfigRow>({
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
        formData.value = data;
        formApi.setValues(formData.value);
        formApi.setState({ schema: useConfigSchema() });
      } else {
        formData.value = undefined;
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
      await (formData.value?.id
        ? updateSafeguardSystemConfigApi(formData.value.id, data)
        : addSafeguardSystemConfigApi(data));
      message.success($t('ui.actionMessage.operationSuccess'));
      modalApi.close();
      emit('success');
    } finally {
      modalApi.unlock();
    }
  }
}

const getDrawerTitle = computed(() =>
  formData.value?.id
    ? $t('ui.actionTitle.edit', [$t('safeguard.config.sectionTitle')])
    : $t('ui.actionTitle.create', [$t('safeguard.config.sectionTitle')]),
);
</script>

<template>
  <Modal class="w-full max-w-200">
    <template #title>
      <div class="font-normal">{{ getDrawerTitle }}</div>
    </template>
    <Form class="mx-4 py-4 pr-10" />
  </Modal>
</template>
