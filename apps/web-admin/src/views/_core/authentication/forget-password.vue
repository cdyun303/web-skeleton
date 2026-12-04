<script lang="ts" setup>
import type { VbenFormSchema } from '@vben/common-ui';

import { computed, ref, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';

import { z } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { AuthenticationForgetPassword } from '@cdyun/ui';
import { message } from 'antdv-next';
defineOptions({ name: 'ForgetPassword' });

const router = useRouter();
const loading = ref(false);
const CODE_LENGTH = 6;
const forgetRef =
  useTemplateRef<InstanceType<typeof AuthenticationForgetPassword>>(
    'forgetRef',
  );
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
          const formApi = forgetRef.value?.getFormApi();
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
    {
      component: 'VbenInputPassword',
      componentProps: {
        passwordStrength: true,
        placeholder: $t('page.auth.passwordTip'),
      },
      fieldName: 'password',
      label: $t('page.auth.password'),
      renderComponentContent() {
        return {
          strengthText: () => $t('page.auth.passwordStrength'),
        };
      },
      rules: z.string().min(1, { message: $t('page.auth.passwordTip') }),
    },
    {
      component: 'VbenInputPassword',
      componentProps: {
        placeholder: $t('page.auth.confirmPassword'),
      },
      dependencies: {
        rules(values) {
          const { password } = values;
          return z
            .string({ error: $t('page.auth.passwordTip') })
            .min(1, { message: $t('page.auth.passwordTip') })
            .refine((value) => value === password, {
              message: $t('page.auth.confirmPasswordTip'),
            });
        },
        triggerFields: ['password'],
      },
      fieldName: 'confirm_pwd',
      label: $t('page.auth.confirmPassword'),
      renderComponentContent() {
        return {
          strengthText: () => $t('page.auth.passwordStrength'),
        };
      },
      rules: z.string().min(1, { message: $t('page.auth.passwordTip') }),
    },
  ];
});

async function handleSubmit(value: Record<string, any>) {
  loading.value = true;
  try {
    // await forgetApi(value);
    console.warn('forget submit:', value);
    message.success('重置密码成功');
    // 重置成功后跳转到首页
    await router.push('/auth/login');
  } catch (error) {
    console.error('重置密码失败:', error);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <AuthenticationForgetPassword
    ref="forgetRef"
    :title="$t('page.auth.forgetPassword')"
    :sub-title="$t('page.auth.forgetPasswordSubtitle')"
    submit-button-text="发送"
    :form-schema="formSchema"
    :loading="loading"
    @submit="handleSubmit"
  />
</template>
