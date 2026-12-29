import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {after, before, beforeEach, describe, it} from 'node:test';
import request from 'supertest';
import app from '../../src/app.js';
import Order from '../../src/models/order.model.js';
import Product from '../../src/models/product.model.js';
import {createAdmin, createProduct, createUser, login} from '../helpers/data.js';
import {clearDB, startDB, stopDB} from '../helpers/db.js';

const URL = '/api/v1/orders';
const shippingAddress = {
    fullName: 'Khách Test', phone: '0901234567', address: '12 Nguyễn Trãi, Quận 1',
};

let auth;
let product; // giá 100000, tồn kho 5

before(startDB);
beforeEach(async () => {
    await clearDB();
    auth = await login(await createUser());
    product = await createProduct();
});
after(stopDB);

const makeBody = (quantity, data = {}) => ({
    items: [{productId: product.id, quantity}],
    shippingAddress,
    expectedTotal: product.price * quantity,
    checkoutId: randomUUID(),
    ...data,
});
const postOrder = (body) => request(app).post(URL).set(auth).send(body);
const getStock = async () => (await Product.findById(product.id)).stock;

describe('POST /orders', () => {
    it('thành công: tính đúng tiền, trừ tồn kho', async () => {
        const res = await postOrder(makeBody(2));
        assert.equal(res.status, 201);
        assert.equal(res.body.data.totalAmount, 200000);
        assert.equal(res.body.data.status, 'pending');
        assert.equal(await getStock(), 3);
    });

    it('gửi 2 lần cùng checkoutId: chỉ có một đơn', async () => {
        const body = makeBody(2);
        const [first, second] = await Promise.all([postOrder(body), postOrder(body)]);
        assert.equal(first.body.data.id, second.body.data.id);
        assert.equal(await Order.countDocuments(), 1);
        assert.equal(await getStock(), 3);
    });

    it('không đủ hàng: 409, tồn kho giữ nguyên', async () => {
        const res = await postOrder(makeBody(6));
        assert.equal(res.status, 409);
        assert.equal(await Order.countDocuments(), 0);
        assert.equal(await getStock(), 5);
    });

    it('client gửi tổng tiền sai: 409', async () => {
        const res = await postOrder(makeBody(1, {expectedTotal: 1}));
        assert.equal(res.status, 409);
        assert.equal(await getStock(), 5);
    });

    it('địa chỉ sai: 422, tồn kho được hoàn lại', async () => {
        const address = {...shippingAddress, phone: '123'};
        const res = await postOrder(makeBody(1, {shippingAddress: address}));
        assert.equal(res.status, 422);
        assert.equal(res.body.error.details[0].field, 'shippingAddress.phone');
        assert.equal(await getStock(), 5);
    });
});

describe('GET /orders/me', () => {
    it('chỉ thấy đơn của mình', async () => {
        await postOrder(makeBody(1));
        const other = await login(await createUser({email: 'khac@test.vn'}));

        const mine = await request(app).get(`${URL}/me`).set(auth);
        const theirs = await request(app).get(`${URL}/me`).set(other);
        assert.equal(mine.body.data.length, 1);
        assert.equal(theirs.body.data.length, 0);
    });
});

describe('PATCH /admin/orders/:id/status', () => {
    let url;
    beforeEach(async () => {
        const res = await postOrder(makeBody(2));
        url = `/api/v1/admin/orders/${res.body.data.id}/status`;
    });

    it('customer: 403', async () => {
        const res = await request(app).patch(url).set(auth).send({status: 'confirmed'});
        assert.equal(res.status, 403);
    });

    it('admin: đi đúng thứ tự trạng thái, hủy đơn thì hoàn kho', async () => {
        const admin = await login(await createAdmin());
        const setStatus = (status) =>
            request(app).patch(url).set(admin).send({status});

        assert.equal((await setStatus('delivered')).status, 409); // chưa xác nhận
        assert.equal((await setStatus('abc')).status, 422);
        assert.equal((await setStatus('confirmed')).status, 200);
        assert.equal(await getStock(), 3);
        assert.equal((await setStatus('cancelled')).status, 200);
        assert.equal(await getStock(), 5);
    });
});
