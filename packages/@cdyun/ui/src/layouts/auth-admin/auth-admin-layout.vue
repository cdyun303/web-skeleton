<script setup lang="ts">
import { preferences, usePreferences } from '@vben/preferences';

import { Copyright } from '../../components';
import AuthAdminFormView from './form.vue';
import SloganIcon from './slogan.vue';

interface Props {
  appName?: string;
  copyright?: boolean;
  logo?: string;
  pageDescription?: string;
  pageTitle?: string;
  sloganImage?: string;
  toolbar?: boolean;
}

withDefaults(defineProps<Props>(), {
  appName: '',
  copyright: true,
  logo: '',
  pageDescription: '',
  pageTitle: '',
  sloganImage: '',
  toolbar: true,
});

const { authPanelCenter, authPanelLeft, authPanelRight, isDark } =
  usePreferences();
</script>

<template>
  <div
    :class="[isDark]"
    class="flex min-h-full flex-1 select-none overflow-x-hidden"
  >
    <!-- 左侧认证面板 -->
    <AuthAdminFormView
      v-if="authPanelLeft"
      class="min-h-full w-2/5 flex-1"
      transition-name="slide-left"
    >
      <template v-if="copyright" #copyright>
        <slot name="copyright">
          <Copyright
            v-if="preferences.copyright.enable"
            v-bind="preferences.copyright"
          />
        </slot>
      </template>
    </AuthAdminFormView>

    <!-- 头部 Logo 和应用名称 -->
    <div v-if="logo || appName" class="absolute left-0 top-0 z-10 flex flex-1">
      <div
        class="text-foreground lg:text-foreground ml-10 mt-10 flex flex-1 items-center align-middle sm:left-6 sm:top-6"
      >
        <img v-if="logo" :alt="appName" :src="logo" class="mr-2" width="80" />
        <p v-if="appName" class="m-0 text-4xl font-medium text-white">
          {{ appName }}
        </p>
      </div>
    </div>

    <!-- 系统介绍 -->
    <div
      v-if="!authPanelCenter"
      class="relative hidden w-0 flex-1 text-white lg:block"
    >
      <div
        class="bg-background-deep absolute inset-0 h-full w-full dark:bg-[#070709]"
      >
        <div
          class="login-background flex-col-center absolute left-0 top-0 size-full"
        >
          <SloganIcon
            v-if="!sloganImage"
            :alt="appName"
            class="animate-float"
          />
        </div>
        <div class="flex-col-center -enter-x mr-20 h-full">
          <template v-if="sloganImage">
            <img
              :alt="appName"
              :src="sloganImage"
              class="animate-float h-64 w-2/5"
            />
          </template>
          <div class="text-1xl mt-6 font-sans lg:text-4xl">
            {{ pageTitle }}
          </div>
          <div class="dark:text-muted-foreground mt-2">
            {{ pageDescription }}
          </div>
        </div>
      </div>
    </div>

    <!-- 中心认证面板 -->
    <div v-if="authPanelCenter" class="flex-center relative w-full">
      <div class="login-background absolute left-0 top-0 size-full"></div>
      <AuthAdminFormView
        class="md:bg-background shadow-primary/5 shadow-float w-full rounded-3xl pb-20 md:w-2/3 lg:w-1/2 xl:w-[36%]"
      >
        <template v-if="copyright" #copyright>
          <slot name="copyright">
            <Copyright
              v-if="preferences.copyright.enable"
              v-bind="preferences.copyright"
            />
          </slot>
        </template>
      </AuthAdminFormView>
    </div>

    <!-- 右侧认证面板 -->
    <AuthAdminFormView v-if="authPanelRight" class="min-h-full w-2/5 flex-1">
      <template v-if="copyright" #copyright>
        <slot name="copyright">
          <Copyright
            v-if="preferences.copyright.enable"
            v-bind="preferences.copyright"
          />
        </slot>
      </template>
    </AuthAdminFormView>
  </div>
</template>

<style scoped>
.login-background {
  color: #fff;
  background-image: linear-gradient(
    135deg,
    hsl(var(--primary)) 0%,
    hsl(var(--primary)) 100%
  );
}
</style>
