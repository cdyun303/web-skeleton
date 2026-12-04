import { eventHandler } from 'h3';
import { verifyAccessToken } from '~/api/admin/jwt-cdyun';
import { MOCK_CODES } from '~/api/admin/mock-cdyun-data';
import { unAuthorizedResponse, useResponseSuccess } from '~/utils/response';

export default eventHandler((event) => {
  const userinfo = verifyAccessToken(event);
  if (!userinfo) {
    return unAuthorizedResponse(event);
  }

  const codes =
    MOCK_CODES.find((item) => item.username === userinfo.username)?.codes ?? [];

  return useResponseSuccess(codes);
});
