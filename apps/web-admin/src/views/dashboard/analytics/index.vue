<script lang="ts" setup>
import { Page } from '@vben/common-ui';
import { useUserStore } from '@vben/stores';
const userStore = useUserStore();
</script>

<template>
  <Page auto-content-height>
    <div class="h-full rounded-md bg-card flex items-center justify-center">
      <div>
        <h5 class="text-2xl text-foreground">
          你好！{{ userStore.userInfo?.realName }}，欢迎登录系统
        </h5>
      </div>
    </div>
  </Page>
</template>
