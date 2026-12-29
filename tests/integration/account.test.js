import assert from 'node:assert/strict';
import {after, before, beforeEach, describe, it} from 'node:test';
import request from 'supertest';
import app from '../../src/app.js';
import {PASSWORD, createUser, login} from '../helpers/data.js';
import {clearDB, startDB, stopDB} from '../helpers/db.js';

const AUTH = '/api/v1/auth';

before(startDB);
beforeEach(clearDB);
after(stopDB);

describe('POST /auth/register', () => {
    const body = {name: 'Lê Mới', email: 'moi@test.vn', password: PASSWORD};

    it('hợp lệ: 201, vai trò customer, không lộ mật khẩu', async () => {
        const res = await request(app).post(`${AUTH}/register`).send(body);
        assert.equal(res.status, 201);
        assert.equal(res.body.data.role, 'customer');
        assert.doesNotMatch(res.text, /password/i);
    });

    it('gửi thêm role=admin: 422', async () => {
        const res = await request(app)
            .post(`${AUTH}/register`)
            .send({...body, role: 'admin'});
        assert.equal(res.status, 422);
        assert.equal(res.body.error.details[0].field, 'role');
    });

    it('dữ liệu sai: 422, chỉ ra từng trường', async () => {
        const res = await request(app)
            .post(`${AUTH}/register`)
            .send({name: 'A', email: 'abc', password: '123'});
        assert.equal(res.status, 422);
        const fields = res.body.error.details.map((detail) => detail.field).sort();
        assert.deepEqual(fields, ['email', 'name', 'password']);
    });
});

describe('GET /auth/me', () => {
    it('thiếu token: 401', async () => {
        const res = await request(app).get(`${AUTH}/me`);
        assert.equal(res.status, 401);
        assert.equal(res.body.error.code, 'UNAUTHENTICATED');
    });

    it('token bịa: 401', async () => {
        const res = await request(app).get(`${AUTH}/me`).set('Authorization', 'Bearer abc');
        assert.equal(res.body.error.code, 'INVALID_TOKEN');
    });

    it('tài khoản bị khóa sau khi đăng nhập: token mất hiệu lực ngay', async () => {
        const user = await createUser();
        const auth = await login(user);
        const first = await request(app).get(`${AUTH}/me`).set(auth);
        assert.equal(first.status, 200);

        await user.set({isActive: false}).save();
        const res = await request(app).get(`${AUTH}/me`).set(auth);
        assert.equal(res.status, 401);
    });
});

describe('Đăng xuất', () => {
    // agent giữ cookie giữa các request, giống trình duyệt
    const loginDevice = async (user) => {
        const agent = request.agent(app);
        const res = await agent
            .post(`${AUTH}/login`)
            .send({email: user.email, password: PASSWORD});
        return {agent, token: res.body.data.accessToken};
    };

    it('logout: chỉ thiết bị đó phải đăng nhập lại', async () => {
        const user = await createUser();
        const phone = await loginDevice(user);
        const laptop = await loginDevice(user);

        const res = await phone.agent.post(`${AUTH}/logout`);
        assert.equal(res.status, 204);
        assert.equal((await phone.agent.post(`${AUTH}/refresh`)).status, 401);
        assert.equal((await laptop.agent.post(`${AUTH}/refresh`)).status, 200);
    });

    it('logout-all: mọi thiết bị phải đăng nhập lại', async () => {
        const user = await createUser();
        const phone = await loginDevice(user);
        const laptop = await loginDevice(user);

        const res = await phone.agent
            .post(`${AUTH}/logout-all`)
            .set('Authorization', `Bearer ${phone.token}`);
        assert.equal(res.status, 204);
        assert.equal((await laptop.agent.post(`${AUTH}/refresh`)).status, 401);
    });
});
