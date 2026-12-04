import { eventHandler } from 'h3';
import { verifyAccessToken } from '~/api/admin/jwt-cdyun';
import { MOCK_MENUS } from '~/api/admin/mock-cdyun-data';
import { unAuthorizedResponse, useResponseSuccess } from '~/utils/response';

export default eventHandler(async (event) => {
  const userinfo = verifyAccessToken(event);
  if (!userinfo) {
    return unAuthorizedResponse(event);
  }

  const menus =
    MOCK_MENUS.find((item) => item.username === userinfo.username)?.menus ?? [];
  return useResponseSuccess(menus);
});
