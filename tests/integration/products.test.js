import assert from 'node:assert/strict';
import {after, before, beforeEach, describe, it} from 'node:test';
import request from 'supertest';
import app from '../../src/app.js';
import Product from '../../src/models/product.model.js';
import {
    createAdmin, createCategory, createProduct, createUser, login,
} from '../helpers/data.js';
import {clearDB, startDB, stopDB} from '../helpers/db.js';

const URL = '/api/v1/products';

before(startDB);
beforeEach(clearDB);
after(stopDB);

describe('Quyền ghi sản phẩm', () => {
    it('thiếu token: 401', async () => {
        const res = await request(app).post(URL).send({name: 'Loa'});
        assert.equal(res.status, 401);
        assert.equal(await Product.countDocuments(), 0);
    });

    it('customer: 403', async () => {
        const auth = await login(await createUser());
        const res = await request(app).post(URL).set(auth).send({name: 'Loa'});
        assert.equal(res.status, 403);
        assert.equal(res.body.error.code, 'FORBIDDEN');
    });
});

describe('CRUD sản phẩm với tài khoản Admin', () => {
    let auth;
    beforeEach(async () => {
        auth = await login(await createAdmin());
    });

    it('dữ liệu không hợp lệ: 422, không lưu gì', async () => {
        const category = await createCategory();
        const res = await request(app).post(URL).set(auth)
            .send({name: 'Loa', price: -1, stock: 1, categoryId: category.id});
        assert.equal(res.status, 422);
        assert.deepEqual(res.body.error.details, [
            {field: 'price', message: 'Giá phải lớn hơn 0'},
        ]);
        assert.equal(await Product.countDocuments(), 0);
    });

    it('tạo: 201, có Location, đọc lại được', async () => {
        const category = await createCategory();
        const res = await request(app).post(URL).set(auth)
            .send({name: 'Loa Mini', price: 200000, stock: 3, categoryId: category.id});
        assert.equal(res.status, 201);

        const detail = await request(app).get(res.get('Location'));
        assert.equal(detail.status, 200);
        assert.equal(detail.body.data.name, 'Loa Mini');
        assert.equal(detail.body.data.category.name, 'Phụ kiện');
    });

    it('sửa một phần: trường không gửi giữ nguyên', async () => {
        const product = await createProduct();
        const res = await request(app).patch(`${URL}/${product.id}`).set(auth)
            .send({price: 90000});
        assert.equal(res.status, 200);
        assert.equal(res.body.data.price, 90000);
        assert.equal(res.body.data.stock, product.stock);
    });

    it('xóa: 204, sau đó 404', async () => {
        const product = await createProduct();
        const res = await request(app).delete(`${URL}/${product.id}`).set(auth);
        assert.equal(res.status, 204);
        const detail = await request(app).get(`${URL}/${product.id}`);
        assert.equal(detail.status, 404);
    });
});
