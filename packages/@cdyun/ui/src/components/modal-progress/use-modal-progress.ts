import type { ModalProgressOptions } from './modal-progress';
import type { ExtendedModalProgressApi } from './modal-progress-api';

import { defineComponent, h } from 'vue';

import { useVbenModal } from '@vben-core/popup-ui';
import { useSelector } from '@vben-core/shared/store';

import { ModalProgressApi } from './modal-progress-api';
import CdyunModalProgress from './modal-progress.vue';

/**
 * 进度弹窗：基于 Vben Modal 封装，提供 [组件, api] 形式的响应式进度管理
 *
 * @example
 * ```ts
 * const [UploadModal, uploadApi] = useModalProgress({ title: '上传文件' });
 * uploadApi.start('demo.zip');
 * uploadApi.updateProgress(50);
 * uploadApi.succeed(); // 或 uploadApi.fail()
 * uploadApi.close();
 * ```
 * ```vue
 * <UploadModal />
 * ```
 */
export function useModalProgress(options: ModalProgressOptions = {}) {
  const progressApi = new ModalProgressApi();

  const { onClosed, ...modalOptions } = options;

  const [Modal, modalApi] = useVbenModal({
    title: '上传文件',
    fullscreenButton: false,
    class: 'w-100 top-1/3',
    headerClass: 'border-0',
    contentClass: 'min-h-0 pt-2 pb-8 px-5',
    footer: false,
    ...modalOptions,
    onClosed() {
      onClosed?.();
      // 关闭动画结束后重置进度，避免下次打开闪现旧进度
      progressApi.reset();
    },
  });

  /**
   * 进度方法包装：转发到内部 progressApi 并返回组合 api 以支持链式调用。
   * 不能整体 Object.assign(progressApi)——其 store/setState 会覆盖 ModalApi
   * 的弹窗状态 store，导致 title、footer 等弹窗配置丢失。
   */
  function chain<Args extends unknown[]>(
    fn: (...args: Args) => unknown,
  ): (...args: Args) => ExtendedModalProgressApi {
    return (...args: Args) => {
      fn(...args);
      return api;
    };
  }

  const api: ExtendedModalProgressApi = Object.assign(modalApi, {
    fail: chain(() => progressApi.fail()),
    reset: chain(() => progressApi.reset()),
    setFileName: chain((fileName: string) => progressApi.setFileName(fileName)),
    start(fileName?: string) {
      progressApi.reset();
      if (fileName !== undefined) {
        progressApi.setFileName(fileName);
      }
      modalApi.open();
      return api;
    },
    succeed: chain(() => progressApi.succeed()),
    updateProgress: chain((percent: number) =>
      progressApi.updateProgress(percent),
    ),
  });

  const ModalProgress = defineComponent(
    (_props, { attrs, slots }) => {
      const progressState = useSelector(progressApi.store);
      return () =>
        h(
          Modal,
          { ...attrs },
          {
            ...slots,
            default: () => [
              h(CdyunModalProgress, { ...progressState.value }),
              ...(slots.default?.() ?? []),
            ],
          },
        );
    },
    {
      name: 'CdyunModalProgress',
      inheritAttrs: false,
    },
  );

  return [ModalProgress, api] as const;
}
