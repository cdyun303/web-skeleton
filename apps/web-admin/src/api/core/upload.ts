import type { CoreType } from '.';

import { requestClient } from '#/api/request';

/**
 * 上传
 */
export async function uploadFileApi({
  file,
  onError,
  onProgress,
  onSuccess,
  onUploadProgress,
}: CoreType.UploadFileParams) {
  try {
    onProgress?.({ percent: 0 });

    const data = await requestClient.upload(
      '/core/upload/move',
      { file },
      { onUploadProgress },
    );

    onProgress?.({ percent: 100 });
    onSuccess?.(data, file);
  } catch (error) {
    onError?.(error instanceof Error ? error : new Error(String(error)));
  }
}
