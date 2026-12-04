<script setup lang="ts">
import type { MenuItemType, MenuProps } from 'antdv-next';

import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useAccess } from '@vben/access';
import { Page } from '@vben/common-ui';
import { preferences } from '@vben/preferences';
import { useUserStore } from '@vben/stores';

import { Separator, VbenAvatar } from '@vben-core/shadcn-ui';

import { useCode } from '@cdyun/hooks';
import { Menu } from 'antdv-next';

import { $t } from '#/locales';

import InfoSetting from './info-setting.vue';
import LogSetting from './log-setting.vue';
import ProfileNotificationSetting from './notification-setting.vue';
import ProfileSecuritySetting from './security-setting.vue';

const { hasAccessByCodes } = useAccess();
const userStore = useUserStore();
const { $code } = useCode();

const route = useRoute();
const router = useRouter();

const current = ref<string>('info');
const menuItems = ref<MenuItemType[]>([]);
const DefaultMenu = [
  {
    label: $t('profile.user.menuTitle'),
    key: 'info',
    auth_code: $code('profile.user.list'),
    path: '/profile/info',
  },
  {
    label: $t('profile.security.menuTitle'),
    key: 'security',
    auth_code: $code('profile.security.list'),
    path: '/profile/security',
  },
  {
    label: $t('profile.log.menuTitle'),
    key: 'log',
    auth_code: $code('profile.log.list'),
    path: '/profile/log',
  },
  {
    label: $t('profile.notice.menuTitle'),
    key: 'notice',
    auth_code: $code('profile.notice.list'),
    path: '/profile/notice',
  },
];
function handleClick(e: any) {
  router.push({ path: e.key });
}

const menuStyles: MenuProps['styles'] = {
  root: { border: '0px' },
  item: { height: '48px', lineHeight: '48px' },
};

onMounted(() => {
  menuItems.value = DefaultMenu.filter((item) =>
    hasAccessByCodes([item.auth_code]),
  );
});

watch(
  () => route.path,
  (path) => {
    const tab = DefaultMenu.find((tab) => tab?.path === path);
    if (tab) {
      current.value = tab.key;
    }
  },
  { immediate: true },
);
</script>
<template>
  <Page auto-content-height>
    <div class="flex size-full">
      <div class="bg-card rounded-lg w-1/6 flex-none">
        <div class="mt-4 flex-col-center h-50 gap-4">
          <VbenAvatar
            :src="userStore.userInfo?.avatar ?? preferences.app.defaultAvatar"
            :alt="userStore.userInfo?.realName ?? ''"
            class="size-20"
          />
          <span class="text-lg font-semibold">
            {{ userStore.userInfo?.realName ?? '' }}
          </span>
        </div>
        <Separator class="my-4" />
        <div class="m-4 menu-box">
          <Menu
            :selected-keys="[current]"
            mode="vertical"
            :items="menuItems"
            :styles="menuStyles"
            @click="handleClick"
          />
        </div>
      </div>
      <div class="bg-card rounded-lg ml-3 w-5/6 flex-auto py-2">
        <InfoSetting v-if="current === 'info'" />
        <ProfileSecuritySetting v-if="current === 'security'" />
        <LogSetting v-if="current === 'log'" />
        <ProfileNotificationSetting v-if="current === 'notice'" />
      </div>
    </div>
  </Page>
</template>
