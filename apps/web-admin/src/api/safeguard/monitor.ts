import type { SafeguardType } from '.';

import { requestClient } from '#/api/request';

/**
 * 获取监控数据
 */
export async function getMonitorApi() {
  return requestClient.get<SafeguardType.MonitorData>('/safeguard/monitor/get');
}
