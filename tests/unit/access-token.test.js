import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {
    ACCESS_TOKEN_TTL, signAccessToken, verifyAccessToken,
} from '../../src/utils/accessToken.js';

const user = {id: '6b2f1c6456a85160f568854a'};

describe('Access Token', () => {
    it('ký rồi xác minh thì lấy lại được id người dùng', () => {
        const payload = verifyAccessToken(signAccessToken(user));
        assert.equal(payload.sub, user.id);
    });

    it('từ chối token bị sửa payload', () => {
        const [header, , signature] = signAccessToken(user).split('.');
        const fake = Buffer.from('{"sub":"admin"}').toString('base64url');
        assert.throws(
            () => verifyAccessToken(`${header}.${fake}.${signature}`),
            {status: 401, apiCode: 'INVALID_TOKEN'},
        );
    });

    it('từ chối token hết hạn', (t) => {
        t.mock.timers.enable({apis: ['Date'], now: Date.now()}); // đồng hồ giả
        const token = signAccessToken(user);
        t.mock.timers.tick((ACCESS_TOKEN_TTL + 1) * 1000); // tua nhanh 15 phút
        assert.throws(() => verifyAccessToken(token), {apiCode: 'TOKEN_EXPIRED'});
    });
});
