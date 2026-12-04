import type { Recordable } from '@vben/types';

import type { SafeguardType } from '.';

import { requestClient } from '#/api/request';

/**
 * 邮件日志列表
 * @param params
 */
export async function getMailListApi(params: Recordable<any> = {}) {
  return requestClient.get<Array<SafeguardType.MailRow>>(
    '/safeguard/mail/list',
    {
      params,
    },
  );
}

/**
 * 邮件日志删除
 * @param data
 */
export async function deleteMailApi(data: Recordable<any> = {}) {
  return requestClient.delete(`/safeguard/mail/delete`, { data });
}

/**
 * 测试邮件
 */
export async function sendMailApi(data: Recordable<any> = {}) {
  return requestClient.post('/safeguard/mail/send', data);
}
