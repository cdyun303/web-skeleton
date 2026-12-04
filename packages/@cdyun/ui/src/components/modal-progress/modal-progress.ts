import type { ModalApiOptions } from '@vben-core/popup-ui';

/** 进度状态：进行中 / 失败 / 成功 */
export type ProgressStatus = 'active' | 'exception' | 'success';

/** 进度弹窗内容组件的属性 */
export interface ModalProgressProps {
  /** 文件名 */
  fileName?: string;
  /** 进度百分比（0-100） */
  percent?: number;
  /** 进度状态 */
  status?: ProgressStatus;
}

/** 进度 store 的完整状态 */
export type ModalProgressState = Required<ModalProgressProps>;

/** useModalProgress 配置，透传 Vben Modal 的配置（title、class、回调等） */
export type ModalProgressOptions = Omit<ModalApiOptions, 'connectedComponent'>;
