<script lang="ts" setup>
import { onMounted, ref } from 'vue';

import { $t } from '@vben/locales';
import { debounce } from '@vben/utils';

import { message, Spin } from 'antdv-next';

import { useVbenForm } from '#/adapter/form';
import { updateProfileUserInfoApi } from '#/api';
import { useAuthStore } from '#/store';

import { useInfoFormSchema } from './data';

const loading = ref<boolean>(false);
const authStore = useAuthStore();

const [Form, formApi] = useVbenForm({
  actionPosition: 'center',
  commonConfig: {
    colon: true,
    componentProps: {
      class: 'w-full',
      size: 'large',
    },
  },
  submitButtonOptions: {
    content: $t('profile.user.submitTitle'),
  },
  resetButtonOptions: {
    show: false,
  },
  // 提交函数
  handleSubmit: debounce(onSubmit, 200),
  layout: 'horizontal',
  schema: useInfoFormSchema(),
});

async function onSubmit(values: Record<string, any>) {
  loading.value = true;
  const { valid } = await formApi.validate();
  if (!valid) return;
  await updateProfileUserInfoApi({
    real_name: values.realName,
    email: values.email,
    phone: values.phone,
    summary: values.summary,
  })
    .then(() => {
      message.success($t('ui.actionMessage.operationSuccess'));
    })
    .finally(() => {
      setTimeout(() => {
        loading.value = false;
      }, 1500);
    });

  await authStore.fetchUserInfo();
}

onMounted(async () => {
  const userinfo = await authStore.fetchUserInfo();
  formApi.setValues(userinfo);
});
</script>

<template>
  <Spin :spinning="loading">
    <div class="my-20 flex justify-center">
      <Form class="w-full xl:w-2/3 px-10" />
    </div>
  </Spin>
</template>
