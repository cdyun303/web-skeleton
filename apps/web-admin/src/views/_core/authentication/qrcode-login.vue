<script lang="ts" setup>
import { LOGIN_PATH } from '@vben/constants';

import { AuthenticationQrCodeLogin } from '@cdyun/ui';

defineOptions({ name: 'QrCodeLogin' });
</script>

<template>
  <AuthenticationQrCodeLogin :login-path="LOGIN_PATH" />
</template>
