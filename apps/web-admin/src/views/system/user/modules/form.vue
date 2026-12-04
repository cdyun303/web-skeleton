<script lang="ts" setup>
import type { VbenFormSchema } from '#/adapter/form';
import type { SystemType } from '#/api';

import { computed, nextTick, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { message } from 'antdv-next';

import { useVbenForm } from '#/adapter/form';
import { addSystemUserApi, updateSystemUserApi } from '#/api';
import { $t } from '#/locales';

import { useFormSchema } from '../data';

const emits = defineEmits(['success']);

interface SystemUserForm extends Omit<SystemType.SystemUser, 'dept' | 'roles'> {
  roles?: string[];
  dept?: string[];
}

const formData = ref<SystemUserForm>();
const vbenSchema = ref<VbenFormSchema[]>(useFormSchema());

const [Form, formApi] = useVbenForm({
  schema: vbenSchema.value as any,
  showDefaultActions: false,
});

const id = ref();
const [Drawer, drawerApi] = useVbenDrawer<null | SystemUserForm>({
  class: 'w-[680px]',
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) return;
    const values = await formApi.getValues();
    drawerApi.lock();
    (id.value
      ? updateSystemUserApi(id.value, values)
      : addSystemUserApi(values)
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
        delete data.password;
        formData.value = data;
        id.value = data.id;
      } else {
        formData.value = undefined;
        id.value = undefined;

        const schema = vbenSchema.value;
        schema.forEach((item) => {
          if (item.fieldName === 'password') {
            item.rules = 'required';
          }
        });
        vbenSchema.value = schema;
      }

      // Wait for Vue to flush DOM updates (form fields mounted)
      await nextTick();
      if (data) {
        formApi.setValues(data);
      }
    }
  },
});

const getDrawerTitle = computed(() => {
  return formData.value?.id
    ? $t('ui.actionTitle.edit', [$t('system.user.sectionTitle')])
    : $t('ui.actionTitle.create', [$t('system.user.sectionTitle')]);
});
</script>
<template>
  <Drawer :title="getDrawerTitle">
    <Form />
  </Drawer>
</template>
