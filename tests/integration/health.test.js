import assert from 'node:assert/strict';
import {after, before, beforeEach, describe, it} from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app.js';
import Product from '../../src/models/product.model.js';
import {clearDB, startDB, stopDB} from '../helpers/db.js';

before(startDB);
beforeEach(clearDB);
after(stopDB);

describe('Lỗi 500', () => {
    it('giấu chi tiết, chỉ trả về mã để tra log', async (t) => {
        // Giả lập sự cố database. t.mock tự khôi phục hàm gốc khi test kết thúc
        t.mock.method(Product, 'countDocuments', async () => {
            throw new Error('mat-khau-database-bi-lo');
        });
        const res = await request(app).get('/api/v1/products');

        assert.equal(res.status, 500);
        assert.equal(res.body.error.code, 'INTERNAL_ERROR');
        assert.equal(res.body.error.requestId, res.get('X-Request-Id'));
        assert.doesNotMatch(res.text, /mat-khau-database-bi-lo/);
    });

    it('route có :id vẫn trả về đúng mã để tra log', async (t) => {
        t.mock.method(Product, 'findOne', () => {
            throw new Error('su-co');
        });
        t.mock.method(Product, 'findById', () => {
            throw new Error('su-co');
        });
        const id = String(new mongoose.Types.ObjectId());

        const api = await request(app).get(`/api/v1/products/${id}`);
        assert.equal(api.status, 500);
        assert.equal(api.body.error.requestId, api.get('X-Request-Id'));

        const web = await request(app).get(`/products/${id}`);
        assert.equal(web.status, 500);
        assert.ok(web.text.includes(web.get('X-Request-Id')));
    });
});

describe('Health Check', () => {
    it('live và ready trả về 200 khi mọi thứ bình thường', async () => {
        for (const path of ['/health/live', '/health/ready']) {
            const res = await request(app).get(path);
            assert.equal(res.status, 200, path);
        }
    });

    // Đặt cuối cùng vì test này ngắt kết nối database
    it('mất MongoDB: ready báo 503, live vẫn 200', async () => {
        await mongoose.disconnect();
        assert.equal((await request(app).get('/health/ready')).status, 503);
        assert.equal((await request(app).get('/health/live')).status, 200);
    });
});
