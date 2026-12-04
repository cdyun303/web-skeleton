import type { ExtendedModalApi } from '@vben-core/popup-ui';

import type { ModalProgressState } from './modal-progress';

import { Store } from '@vben-core/shared/store';
import { bindMethods } from '@vben-core/shared/utils';

/**
 * 进度 api：管理文件名、百分比与进度状态的响应式 store
 */
export class ModalProgressApi {
  public store: Store<ModalProgressState>;

  constructor(state: Partial<ModalProgressState> = {}) {
    this.store = new Store<ModalProgressState>({
      fileName: '',
      percent: 0,
      status: 'active',
      ...state,
    });
    bindMethods(this);
  }

  /** 标记为失败 */
  fail() {
    return this.setState({ status: 'exception' });
  }

  /** 重置进度 */
  reset() {
    return this.setState({ fileName: '', percent: 0, status: 'active' });
  }

  /** 设置文件名 */
  setFileName(fileName: string) {
    return this.setState({ fileName });
  }

  /** 合并更新进度状态 */
  setState(state: Partial<ModalProgressState>) {
    this.store.setState((prev) => ({ ...prev, ...state }));
    return this;
  }

  /** 标记为成功 */
  succeed() {
    return this.updateProgress(100);
  }

  /** 更新进度，达到 100 时自动标记为成功 */
  updateProgress(percent: number) {
    const normalized = Math.max(0, Math.min(100, Math.round(percent)));
    return this.setState({
      percent: normalized,
      status: normalized >= 100 ? 'success' : 'active',
    });
  }
}

/**
 * useModalProgress 返回的组合 api：Vben Modal api + 进度方法 + start。
 * 注意：不能把 ModalProgressApi 整体 mixin 进来，其 store/setState 会覆盖
 * ModalApi 的弹窗状态 store，导致 title、footer 等弹窗配置丢失。
 */
export type ExtendedModalProgressApi = ExtendedModalApi & {
  /** 标记为失败 */
  fail: () => ExtendedModalProgressApi;
  /** 重置进度 */
  reset: () => ExtendedModalProgressApi;
  /** 设置文件名 */
  setFileName: (fileName: string) => ExtendedModalProgressApi;
  /** 标记为成功（进度置为 100） */
  succeed: () => ExtendedModalProgressApi;
  /** 更新进度，达到 100 时自动标记为成功 */
  updateProgress: (percent: number) => ExtendedModalProgressApi;
  /** 重置进度（可选设置文件名）并打开弹窗 */
  start: (fileName?: string) => ExtendedModalProgressApi;
};
