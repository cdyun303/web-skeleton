import { defineOverridesPreferences } from '@vben/preferences';

import avatar from '#/assets/avatar.webp';
import logo from '#/assets/logo.png';

/**
 * @description 项目配置文件
 * 只需要覆盖项目中的一部分配置，不需要的配置不用覆盖，会自动使用默认配置
 * !!! 更改配置后请清空缓存，否则可能不生效
 */
export const overridesPreferences = defineOverridesPreferences({
  // overrides
  app: {
    accessMode: 'backend',
    name: import.meta.env.VITE_APP_TITLE,
    enableCheckUpdates: false,
    // 偏好设置开关
    enablePreferences: true,
    // 开启刷新Token
    enableRefreshToken: true,
    defaultAvatar: avatar,
    defaultHomePath: '/dashboard/workspace',
  },
  logo: {
    source: logo,
  },
  breadcrumb: {
    enable: false,
    showIcon: false,
  },
  navigation: {
    styleType: 'plain',
  },
  shortcutKeys: {
    enable: false,
  },
  sidebar: {
    collapsedButton: true,
    fixedButton: false,
    width: 200,
  },
  tabbar: {
    draggable: false,
    maxCount: 10,
    showIcon: false,
    wheelable: false,
  },
  theme: {
    builtinType: 'violet',
    colorPrimary: 'hsl(245 82% 67%)',
    mode: 'light',
    radius: '0.25',
  },
  widget: {
    globalSearch: false,
    languageToggle: true,
    themeToggle: false,
    timezone: false,
    logoutButtonPosition: 'user-dropdown',
  },
  copyright: {
    enable: true,
    companyName: 'cdyun有限公司',
    companySiteLink: 'http://cdyun.cn',
    date: '2025-2028',
    icp: 'ICP备888888号',
    icpLink: 'https://beian.miit.gov.cn',
  },
});
