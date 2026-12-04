<script lang="ts" setup>
import type { SafeguardType } from '#/api';

import { computed, h, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Plus, Trash } from '@cdyun/icons';
import { Button, Col, Input, message, Row } from 'antdv-next';

import { useVbenForm } from '#/adapter/form';
import { addConfigOptionApi, updateConfigOptionApi } from '#/api';
import { $t } from '#/locales';

import { useConfigOptionSchema } from '../data';

interface OptionItem {
  label: string;
  value: string;
}

interface ConfigOptionFormData extends Partial<SafeguardType.ConfigOptionRow> {
  config_options: OptionItem[];
}

const emit = defineEmits(['success']);

const formData = ref<ConfigOptionFormData>();

const [Form, formApi] = useVbenForm({
  schema: useConfigOptionSchema(),
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal<SafeguardType.ConfigOptionRow>({
  onConfirm: onSubmit,
  destroyOnClose: true,
  bordered: false,
  fullscreenButton: false,
  closeOnClickModal: false,
  closeOnPressEscape: false,
  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData();
      formData.value = {
        ...data,
        config_options: Array.isArray(data?.config_options)
          ? data.config_options
          : [],
      };
      if (data?.id) {
        await formApi.setValues(data);
        formApi.setState({ schema: useConfigOptionSchema() });
      } else {
        await formApi.reset();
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
    let config_options: OptionItem[] = [];
    if (['radio', 'select'].includes(data.type)) {
      config_options = formData.value?.config_options ?? [];
    }

    try {
      await (formData.value?.id
        ? updateConfigOptionApi(formData.value.id, {
            ...data,
            config_options,
            config_id: formData.value?.config_id,
          })
        : addConfigOptionApi({
            ...data,
            config_options,
            config_id: formData.value?.config_id,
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
    ? $t('ui.actionTitle.edit', [$t('safeguard.configOption.sectionTitle')])
    : $t('ui.actionTitle.create', [$t('safeguard.configOption.sectionTitle')]),
);

const addOpData = () => {
  formData.value?.config_options.push({ label: '', value: '' });
};

const removeOpData = (index: number) => {
  formData.value?.config_options.splice(index, 1);
};
</script>

<template>
  <Modal class="w-full max-w-200">
    <template #title>
      <div class="font-normal">{{ getDrawerTitle }}</div>
    </template>
    <Form class="mx-4 py-4 pr-10">
      <template #opButton>
        <div class="flex flex-col w-full bg-gray-100 p-3 rounded">
          <Row
            :gutter="16"
            class="mb-3"
            v-for="(item, index) in formData?.config_options"
            :key="index"
          >
            <Col :span="10">
              <Input v-model:value="item.label" placeholder="请输入label" />
            </Col>
            <Col :span="10">
              <Input v-model:value="item.value" placeholder="请输入value" />
            </Col>
            <Col :span="4">
              <Button
                danger
                type="primary"
                :icon="h(Trash, { class: 'size-4' })"
                @click="removeOpData(index)"
              />
            </Col>
          </Row>
          <Row>
            <Button
              type="primary"
              :icon="h(Plus, { class: 'size-5' })"
              @click="addOpData"
            />
          </Row>
        </div>
      </template>
    </Form>
  </Modal>
</template>
