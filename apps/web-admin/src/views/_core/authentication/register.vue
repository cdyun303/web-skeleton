<script lang="ts" setup>
import type { VbenFormSchema } from '@vben/common-ui';
import type { Recordable } from '@vben/types';

import { computed, h, ref, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';

import { z } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { AuthenticationRegister } from '@cdyun/ui';
import { message } from 'antdv-next';

defineOptions({ name: 'Register' });

const router = useRouter();
const loading = ref(false);
const CODE_LENGTH = 6;
const registerRef =
  useTemplateRef<InstanceType<typeof AuthenticationRegister>>('registerRef');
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
      fieldName: 'confirmPassword',
      label: $t('page.auth.confirmPassword'),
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
          const formApi = registerRef.value?.getFormApi();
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
      component: 'Checkbox',
      fieldName: 'agreePolicy',
      renderComponentContent: () => ({
        default: () =>
          h('span', [
            $t('authentication.agree'),
            h(
              'a',
              {
                class: 'vben-link ml-1 ',
                href: '',
              },
              `${$t('page.auth.privacyPolicy')} & ${$t('page.auth.terms')}`,
            ),
          ]),
      }),
      rules: z
        .boolean()
        .refine((v) => v, { message: $t('page.auth.agreeTip') }),
    },
  ];
});

async function handleSubmit(value: Recordable<any>) {
  loading.value = true;
  try {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.warn('register submit:', value);
    message.success('注册成功');
    // 重置成功后跳转到首页
    await router.push('/auth/login');
  } catch (error) {
    console.error('注册失败:', error);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <AuthenticationRegister
    ref="registerRef"
    :title="$t('page.auth.createAnAccount')"
    :sub-title="$t('page.auth.createAnAccountSubTitle')"
    :form-schema="formSchema"
    :loading="loading"
    @submit="handleSubmit"
  />
</template>
