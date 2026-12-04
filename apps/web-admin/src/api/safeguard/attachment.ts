import type { Recordable } from '@vben/types';

import type { SafeguardType } from '.';

import { requestClient } from '#/api/request';

/**
 * 附件列表
 */
export async function getAttachmentListApi(params: Recordable<any> = {}) {
  return requestClient.get<Array<SafeguardType.AttachmentRow>>(
    '/safeguard/attachment/list',
    {
      params,
    },
  );
}

/**
 * 更新附件
 *
 * @param id
 * @param data
 */
export async function updateAttachmentApi(
  id: string,
  data: Omit<SafeguardType.AttachmentRow, 'id'>,
) {
  return requestClient.put(`/safeguard/attachment/${id}`, data);
}

/**
 * 批量更新附件
 *
 * @param data
 */
export async function batchUpdateAttachmentApi(data: Recordable<any> = {}) {
  return requestClient.put(`/safeguard/attachment/batch_update`, data);
}

/**
 * 附件删除
 */
export async function deleteAttachmentApi(id: string) {
  return requestClient.delete(`/safeguard/attachment/${id}`);
}

/**
 * 批量删除
 * @param data
 */
export async function deleteMoreAttachmentApi(data: Recordable<any> = {}) {
  return requestClient.delete(`/safeguard/attachment/delete`, { data });
}
