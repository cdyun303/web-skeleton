import { eventHandler } from 'h3';
import { verifyAccessToken } from '~/api/admin/jwt-cdyun';
import { getRoleNameByIds } from '~/api/admin/mock-cdyun-data';
import { unAuthorizedResponse, useResponseSuccess } from '~/utils/response';

export default eventHandler((event) => {
  const userinfo = verifyAccessToken(event);
  if (!userinfo) {
    return unAuthorizedResponse(event);
  }
  if (userinfo.roles) {
    userinfo.roles = getRoleNameByIds(userinfo.roles);
  }
  return useResponseSuccess(userinfo);
});
