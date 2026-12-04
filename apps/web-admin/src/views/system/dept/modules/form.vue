<script lang="ts" setup>
import type { SystemType } from '#/api';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { breakpointsTailwind, useBreakpoints } from '@vueuse/core';
import { message } from 'antdv-next';

import { useVbenForm } from '#/adapter/form';
import { addSystemDeptApi, updateSystemDeptApi } from '#/api';
import { $t } from '#/locales';

import { useSchema } from '../data';

const emit = defineEmits(['success']);
const formData = ref<SystemType.SystemDept>();
type DeptDrawerData =
  | null
  | SystemType.SystemDept
  | { parent_id: SystemType.SystemDept['parent_id'] };

const breakpoints = useBreakpoints(breakpointsTailwind);
const isHorizontal = computed(() => breakpoints.greaterOrEqual('md').value);

const formSchema = computed(() => useSchema(formData.value?.id));
const [Form, formApi] = useVbenForm({
  layout: 'vertical',
  schema: formSchema.value,
  showDefaultActions: false,
});

const [Drawer, drawerApi] = useVbenDrawer<DeptDrawerData>({
  onConfirm: onSubmit,
  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = drawerApi.getData();
      if (data) {
        formData.value = 'id' in data ? data : undefined;
        const formValues = {
          ...data,
          ...(Number(data.parent_id) === 0 ? { parent_id: undefined } : {}),
        };
        formApi.setValues(formValues);
        formApi.setState({ schema: formSchema.value });
      } else {
        formData.value = undefined;
        formApi.reset();
      }
    }
  },
});

defineExpose({ drawerApi });

async function onSubmit() {
  const { valid } = await formApi.validate();
  if (valid) {
    drawerApi.lock();
    const data = await formApi.getValues();
    data.parent_id = data.parent_id ?? 0;
    try {
      await (formData.value?.id
        ? updateSystemDeptApi(formData.value.id, data)
        : addSystemDeptApi(data));
      message.success($t('ui.actionMessage.operationSuccess'));
      drawerApi.close();
      emit('success');
    } finally {
      drawerApi.unlock();
    }
  }
}

const getDrawerTitle = computed(() =>
  formData.value?.id
    ? $t('ui.actionTitle.edit', [$t('system.dept.sectionTitle')])
    : $t('ui.actionTitle.create', [$t('system.dept.sectionTitle')]),
);
</script>

<template>
  <Drawer class="w-full max-w-200" :title="getDrawerTitle">
    <Form class="mx-4" :layout="isHorizontal ? 'horizontal' : 'vertical'" />
  </Drawer>
</template>
