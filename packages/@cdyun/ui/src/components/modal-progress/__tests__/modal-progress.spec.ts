import type { App } from 'vue';

import { createApp, defineComponent, h, nextTick, onMounted } from 'vue';

import { i18n } from '@vben/locales';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { ModalProgressApi } from '../modal-progress-api';
import { useModalProgress } from '../use-modal-progress';

vi.mock('@vben-core/preferences', () => ({
  usePreferences: () => ({
    globalEscapeShortcutKey: { value: true },
  }),
}));

// mock 全局 i18n：提供可控的 locale ref，验证组件库与全局语言的联动
vi.mock('@vben/locales', async () => {
  const { ref } = await import('vue');
  return {
    i18n: { global: { locale: ref('zh-CN') } },
  };
});

let activeApp: App | undefined;

async function mountProgress(
  options: Parameters<typeof useModalProgress>[0] = {},
) {
  let capturedApi: ReturnType<typeof useModalProgress>[1] | undefined;

  const Consumer = defineComponent(() => {
    const [ModalProgress, api] = useModalProgress(options);
    capturedApi = api;
    onMounted(() => {
      api.start('demo.zip');
    });
    return () => h(ModalProgress);
  });

  const host = document.createElement('div');
  document.body.append(host);

  activeApp = createApp(() => h(Consumer));
  activeApp.mount(host);
  await nextTick();
  await nextTick();

  if (!capturedApi) {
    throw new Error('modal progress api was not captured');
  }
  return { api: capturedApi };
}

afterEach(() => {
  activeApp?.unmount();
  activeApp = undefined;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('modal progress api', () => {
  it('initializes with default state', () => {
    const api = new ModalProgressApi();
    expect(api.store.state).toEqual({
      fileName: '',
      percent: 0,
      status: 'active',
    });
  });

  it('clamps and rounds percent on updateProgress', () => {
    const api = new ModalProgressApi();
    api.updateProgress(33.6);
    expect(api.store.state.percent).toBe(34);
    expect(api.store.state.status).toBe('active');

    api.updateProgress(200);
    expect(api.store.state.percent).toBe(100);
    expect(api.store.state.status).toBe('success');

    api.updateProgress(-10);
    expect(api.store.state.percent).toBe(0);
    expect(api.store.state.status).toBe('active');
  });

  it('marks success and failure', () => {
    const api = new ModalProgressApi();
    api.succeed();
    expect(api.store.state.percent).toBe(100);
    expect(api.store.state.status).toBe('success');

    api.fail();
    expect(api.store.state.status).toBe('exception');
  });

  it('resets and sets fileName', () => {
    const api = new ModalProgressApi();
    api.setFileName('a.zip').updateProgress(50).fail();
    expect(api.store.state.fileName).toBe('a.zip');

    api.reset();
    expect(api.store.state).toEqual({
      fileName: '',
      percent: 0,
      status: 'active',
    });
  });

  it('supports chaining via setState return', () => {
    const api = new ModalProgressApi();
    const result = api.setFileName('a.zip').updateProgress(10);
    expect(result).toBe(api);
  });
});

describe('useModalProgress', () => {
  it('opens the modal with fileName and renders progress content', async () => {
    const { api } = await mountProgress();

    expect(api.useStore().value.isOpen).toBe(true);
    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog).toBeInstanceOf(HTMLElement);
    expect(document.body.textContent).toContain('demo.zip');
    expect(document.body.textContent).toContain('0%');
  });

  it('renders the default i18n title and modal config', async () => {
    const { api } = await mountProgress();
    expect(api.useStore().value.title).toBe('上传文件');
    expect(api.useStore().value.footer).toBe(false);
    expect(document.body.textContent).toContain('上传文件');
    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog).toBeInstanceOf(HTMLElement);
    expect(dialog?.className).toContain('w-100');
  });

  it('allows overriding the title via options', async () => {
    const { api } = await mountProgress({ title: '导入数据' });
    expect(api.useStore().value.title).toBe('导入数据');
    expect(document.body.textContent).toContain('导入数据');
  });

  it('syncs the title when the global locale changes', async () => {
    const { api } = await mountProgress();
    expect(document.body.textContent).toContain('上传文件');

    i18n.global.locale.value = 'en-US';
    await nextTick();
    await nextTick();
    expect(api.useStore().value.title).toBe('Upload File');
    expect(document.body.textContent).toContain('Upload File');

    i18n.global.locale.value = 'zh-CN';
    await nextTick();
    await nextTick();
    expect(document.body.textContent).toContain('上传文件');
  });

  it('keeps a custom title when the global locale changes', async () => {
    const { api } = await mountProgress({ title: '导入数据' });

    i18n.global.locale.value = 'en-US';
    await nextTick();
    await nextTick();
    expect(api.useStore().value.title).toBe('导入数据');
  });

  it('updates the progress content reactively', async () => {
    const { api } = await mountProgress();

    api.updateProgress(50);
    await nextTick();
    expect(document.body.textContent).toContain('50%');

    api.succeed();
    await nextTick();
    expect(document.body.textContent).toContain('100%');
    expect(document.querySelector('.text-emerald-500')).toBeInstanceOf(
      HTMLElement,
    );
  });

  it('exposes modal api methods alongside progress api methods', async () => {
    const { api } = await mountProgress();

    expect(typeof api.close).toBe('function');
    expect(typeof api.updateProgress).toBe('function');
    expect(api.start).toBeTypeOf('function');

    await api.close();
    expect(api.useStore().value.isOpen).toBe(false);
  });
});
