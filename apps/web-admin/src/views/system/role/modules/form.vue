<script lang="ts" setup>
import type { SystemType } from '#/api';

import { computed, nextTick, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { message } from 'antdv-next';

import { useVbenForm } from '#/adapter/form';
import { addSystemRoleApi, updateSystemRoleApi } from '#/api';
import { $t } from '#/locales';

import { useFormSchema } from '../data';

const emits = defineEmits(['success']);
const id = ref();

const formData = ref<SystemType.SystemRole>();

const formSchema = computed(() => useFormSchema(id.value));

const [Form, formApi] = useVbenForm({
  schema: formSchema.value,
  showDefaultActions: false,
});

const [Drawer, drawerApi] = useVbenDrawer<null | SystemType.SystemRole>({
  class: 'w-[680px]',
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) return;
    const values = await formApi.getValues();
    drawerApi.lock();
    (id.value
      ? updateSystemRoleApi(id.value, values)
      : addSystemRoleApi(values)
    )
      .then(() => {
        message.success($t('ui.actionMessage.operationSuccess'));
        emits('success');
        drawerApi.close();
      })
      .catch(() => {
        drawerApi.unlock();
      });
  },

  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = drawerApi.getData();
      formApi.reset();

      if (data) {
        formData.value = data;
        id.value = data.id;
        formApi.setState({ schema: formSchema.value });
      } else {
        formData.value = undefined;
        id.value = undefined;
      }

      // Wait for Vue to flush DOM updates (form fields mounted)
      await nextTick();
      if (data) {
        formApi.setValues(data);
      }
    }
  },
});

defineExpose({ drawerApi });

const getDrawerTitle = computed(() => {
  return formData.value?.id
    ? $t('common.edit', $t('system.role.sectionTitle'))
    : $t('common.create', $t('system.role.sectionTitle'));
});
</script>
<template>
  <Drawer :title="getDrawerTitle">
    <Form />
  </Drawer>
</template>
<style lang="css" scoped></style>
