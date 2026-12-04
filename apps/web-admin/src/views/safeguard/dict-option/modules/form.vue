<script lang="ts" setup>
import type { SafeguardType } from '#/api';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'antdv-next';

import { useVbenForm } from '#/adapter/form';
import { addDictOptionApi, updateDictOptionApi } from '#/api';
import { $t } from '#/locales';

import { useFormSchema } from '../data';

const emit = defineEmits(['success']);
const formData = ref<SafeguardType.DictOptionRow>();

const [Form, formApi] = useVbenForm({
  schema: useFormSchema(),
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal<SafeguardType.DictOptionRow>({
  onConfirm: onSubmit,
  destroyOnClose: true,
  bordered: false,
  fullscreenButton: false,
  closeOnClickModal: false,
  closeOnPressEscape: false,
  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData();
      formData.value = data;
      if (data && data.id) {
        formApi.setValues(data);
        formApi.setState({ schema: useFormSchema() });
      } else {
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
        ? updateDictOptionApi(formData.value.id, {
            ...data,
            dict_id: formData.value?.dict_id,
          })
        : addDictOptionApi({
            ...data,
            dict_id: formData.value?.dict_id,
          }));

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
    ? $t('ui.actionTitle.edit', [$t('safeguard.dictOption.sectionTitle')])
    : $t('ui.actionTitle.create', [$t('safeguard.dictOption.sectionTitle')]),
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
