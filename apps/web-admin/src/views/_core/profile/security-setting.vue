<script lang="ts" setup>
import { ref } from 'vue';

import { $t } from '@vben/locales';
import { debounce } from '@vben/utils';

import { message, Spin } from 'antdv-next';

import { useVbenForm } from '#/adapter/form';
import { resetProfilePasswordApi } from '#/api';
import { useAuthStore } from '#/store';

import { useSecurityFormSchema } from './data';

const loading = ref<boolean>(false);
const authStore = useAuthStore();

// 提交表单
async function onSubmit(values: Record<string, any>) {
  loading.value = true;
  const { valid } = await formApi.validate();
  if (!valid) return;
  await resetProfilePasswordApi(values)
    .then(() => {
      message.success($t('ui.actionMessage.operationSuccess'));
    })
    .finally(() => {
      setTimeout(() => {
        loading.value = false;
      }, 1500);
    });

  await authStore.logout(false);
}

const [Form, formApi] = useVbenForm({
  actionPosition: 'center',
  commonConfig: {
    colon: true,
    componentProps: {
      class: 'w-full',
      size: 'large',
    },
  },
  resetButtonOptions: {
    show: false,
  },
  // 提交函数
  handleSubmit: debounce(onSubmit, 200),
  layout: 'horizontal',
  submitButtonOptions: {
    content: $t('profile.security.submitTitle'),
  },
  schema: useSecurityFormSchema(),
});
</script>

<template>
  <Spin :spinning="loading">
    <div class="my-20 flex justify-center">
      <Form class="w-full xl:w-2/3 px-10" @loading="loading" />
    </div>
  </Spin>
</template>
