<script lang="ts" setup>
import type { VbenFormSchema } from '@vben/common-ui';
import type { Recordable } from '@vben/types';

import { computed, ref, useTemplateRef } from 'vue';

import { z } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { AuthenticationCodeLogin } from '@cdyun/ui';
import { message } from 'antdv-next';

defineOptions({ name: 'CodeLogin' });

const loading = ref(false);
const CODE_LENGTH = 6;
const loginRef =
  useTemplateRef<InstanceType<typeof AuthenticationCodeLogin>>('loginRef');
function sendCodeApi(username: string) {
  message.loading({
    content: $t('page.auth.sendingCode'),
    duration: 0,
    key: 'sending-code',
  });
  return new Promise((resolve) => {
    setTimeout(() => {
      message.success({
        content: $t('page.auth.sendCodeSuccess', [username]),
        duration: 3,
        key: 'sending-code',
      });
      resolve({ code: '123456', username });
    }, 3000);
  });
}
const formSchema = computed((): VbenFormSchema[] => {
  return [
    {
      component: 'VbenInput',
      componentProps: {
        placeholder: $t('authentication.mobile'),
      },
      fieldName: 'username',
      label: $t('authentication.mobile'),
      rules: z
        .string()
        .min(1, { message: $t('authentication.mobileTip') })
        .refine((v) => /^\d{11}$/.test(v), {
          message: $t('authentication.mobileErrortip'),
        }),
    },
    {
      component: 'VbenPinInput',
      componentProps: {
        codeLength: CODE_LENGTH,
        createText: (countdown: number) => {
          const text =
            countdown > 0
              ? $t('page.auth.sendText', [countdown])
              : $t('page.auth.sendCode');
          return text;
        },
        handleSendCode: async () => {
          // 模拟发送验证码
          // Simulate sending verification code
          loading.value = true;
          const formApi = loginRef.value?.getFormApi();
          if (!formApi) {
            loading.value = false;
            throw new Error('formApi is not ready');
          }
          await formApi.validateField('username');
          const isPhoneReady = await formApi.isFieldValid('username');
          if (!isPhoneReady) {
            loading.value = false;
            throw new Error($t('page.auth.usernameTip'));
          }
          const { username } = await formApi.getValues();
          await sendCodeApi(username);
          loading.value = false;
        },
        placeholder: $t('page.auth.code'),
      },
      fieldName: 'captcha',
      label: $t('page.auth.code'),
      rules: z.string().length(CODE_LENGTH, {
        message: $t('page.auth.codeTip', [CODE_LENGTH]),
      }),
    },
  ];
});
/**
 * 异步处理登录操作
 * Asynchronously handle the login process
 * @param values 登录表单数据
 */
async function handleLogin(values: Recordable<any>) {
  loading.value = true;
  try {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.warn('code login submit:', values);
  } catch (error) {
    console.error('登录失败:', error);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <AuthenticationCodeLogin
    ref="loginRef"
    :form-schema="formSchema"
    :loading="loading"
    @submit="handleLogin"
  />
</template>
