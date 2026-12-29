import assert from 'node:assert/strict';
import {after, before, beforeEach, describe, it} from 'node:test';
import request from 'supertest';
import app from '../../src/app.js';
import {PASSWORD, createUser} from '../helpers/data.js';
import {clearDB, startDB, stopDB} from '../helpers/db.js';

const AUTH = '/api/v1/auth';

before(startDB);
beforeEach(clearDB);
after(stopDB);

describe('POST /auth/login', () => {
    it('đúng mật khẩu: trả về Access Token, cookie httpOnly', async () => {
        const user = await createUser();
        const res = await request(app)
            .post(`${AUTH}/login`)
            .send({email: user.email, password: PASSWORD});

        assert.equal(res.status, 200);
        assert.ok(res.body.data.accessToken);
        assert.equal(res.body.data.user.email, user.email);
        assert.match(res.get('Set-Cookie')[0], /HttpOnly/);
    });

    it('sai mật khẩu: 401, không có token', async () => {
        const user = await createUser();
        const res = await request(app)
            .post(`${AUTH}/login`)
            .send({email: user.email, password: 'sai-mat-khau'});

        assert.equal(res.status, 401);
        assert.equal(res.body.data, undefined);
    });
});

describe('POST /auth/refresh', () => {
    it('dùng lại Refresh Token cũ: hủy luôn lần đăng nhập đó', async () => {
        const user = await createUser();
        const loginRes = await request(app)
            .post(`${AUTH}/login`)
            .send({email: user.email, password: PASSWORD});
        const refresh = (cookie) =>
            request(app).post(`${AUTH}/refresh`).set('Cookie', cookie);

        const oldCookie = loginRes.get('Set-Cookie');
        const first = await refresh(oldCookie);
        assert.equal(first.status, 200);

        const reused = await refresh(oldCookie); // kẻ trộm gửi lại token đã đổi
        assert.equal(reused.status, 401);

        // Token mới cũng hết hiệu lực theo
        const second = await refresh(first.get('Set-Cookie'));
        assert.equal(second.status, 401);
    });
});
