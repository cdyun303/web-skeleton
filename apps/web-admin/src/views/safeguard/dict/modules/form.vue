<script lang="ts" setup>
import type { SafeguardType } from '#/api';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'antdv-next';

import { useVbenForm } from '#/adapter/form';
import { addSafeguardDictApi, updateSafeguardDictApi } from '#/api';
import { $t } from '#/locales';

import { useDictSchema } from '../data';

const emit = defineEmits(['success']);
const formData = ref<SafeguardType.DictRow>();

const [Form, formApi] = useVbenForm({
  schema: useDictSchema(),
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal<null | SafeguardType.DictRow>({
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
        formApi.setState({ schema: useDictSchema() });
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
        ? updateSafeguardDictApi(formData.value.id, data)
        : addSafeguardDictApi(data));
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
