import { createApp, watchEffect } from 'vue';

import { registerAccessDirective } from '@vben/access';
import { registerLoadingDirective } from '@vben/common-ui';
import { setSupportLanguages, SUPPORT_LANGUAGES } from '@vben/constants';
import { providePluginsOptions } from '@vben/plugins';
import { preferences, updatePreferences } from '@vben/preferences';
import { initStores } from '@vben/stores';
import '@vben/styles';
import '@vben/styles/antdv-next';

import { useTitle } from '@vueuse/core';

import { $t, setupI18n } from '#/locales';
import { router } from '#/router';

import { initComponentAdapter } from './adapter/component';
import { initSetupVbenForm, useVbenForm } from './adapter/form';
import { getCoreConfigApi } from './api';
import App from './app.vue';
import { initDict } from './dict-init';

/**
 * 获取合并远程配置后的偏好设置
 * 远程配置优先，本地配置兜底；接口失败时回退到本地配置，保证应用可正常启动
 * 会过滤非preferences字段
 */
async function loadingRemotePreferences(cachePrefix: string) {
  try {
    const remoteConfig = await getCoreConfigApi(cachePrefix);
    if (remoteConfig && typeof remoteConfig === 'object') {
      const validKeys = new Set(Object.keys(preferences));
      for (const [key, value] of Object.entries(remoteConfig)) {
        if (value && typeof value === 'object' && validKeys.has(key)) {
          updatePreferences({ [key]: value });
        }
      }
    }
  } catch (error) {
    console.warn(error);
  }
}
async function bootstrap(namespace: string) {
  await setSupportLanguages([
    ...SUPPORT_LANGUAGES,
    { label: '繁體中文', value: 'zh-TW' },
  ]);

  // 初始化组件适配器
  await initComponentAdapter();

  // 初始化表单组件
  await initSetupVbenForm();

  // 注入插件全局配置
  providePluginsOptions({
    form: { useVbenForm },
  });

  // 设置弹窗的默认配置
  // setDefaultModalProps({
  //   fullscreenButton: false,
  // });
  // 设置抽屉的默认配置
  // setDefaultDrawerProps({
  //   zIndex: 1020,
  // });

  const app = createApp(App);

  // 注册v-loading指令
  registerLoadingDirective(app, {
    loading: 'loading', // 在这里可以自定义指令名称，也可以明确提供false表示不注册这个指令
    spinning: 'spinning',
  });

  // 国际化 i18n 配置
  await setupI18n(app);

  // 配置 pinia-tore
  await initStores(app, { namespace });

  // 安装权限指令
  registerAccessDirective(app);

  // 初始化 tippy
  const { initTippy } = await import('@vben/common-ui/es/tippy');
  initTippy(app);

  // 配置路由及路由守卫
  app.use(router);

  // 配置Motion插件
  const { MotionPlugin } = await import('@vben/plugins/motion');
  app.use(MotionPlugin);

  // 加载远程偏好设置
  await loadingRemotePreferences(namespace);

  // 初始化字典HANDLER
  initDict();

  // 动态更新标题
  watchEffect(() => {
    if (preferences.app.dynamicTitle) {
      const routeTitle = router.currentRoute.value.meta?.title;
      const pageTitle =
        (routeTitle ? `${$t(routeTitle)} - ` : '') + preferences.app.name;
      useTitle(pageTitle);
    }
  });

  app.mount('#app');
}

export { bootstrap };
