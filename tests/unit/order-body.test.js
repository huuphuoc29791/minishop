import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {parseOrderBody} from '../../src/validators/order.validator.js';

const productId = '6b2f1c6456a85160f568854a';
const body = {
    items: [{productId, quantity: 2}],
    shippingAddress: {fullName: 'An', phone: '0901234567', address: 'Quận 1, TP.HCM'},
    expectedTotal: 200000,
    checkoutId: '0b0e6c1e-8a51-4d0f-9d53-0f3c1a4b5c6d',
};

describe('parseOrderBody', () => {
    it('bỏ qua giá do client gửi', () => {
        const items = [{productId, quantity: 2, unitPrice: 1}];
        const {cart} = parseOrderBody({...body, items});
        assert.deepEqual(cart, [{productId, quantity: 2}]);
    });

    it('từ chối checkoutId rỗng', () => {
        assert.throws(() => parseOrderBody({...body, checkoutId: ''}), {status: 422});
    });

    // Mỗi dòng là một trường hợp sai: tên, giá trị của items
    const cases = [
        ['mảng rỗng', []],
        ['số lượng 0', [{productId, quantity: 0}]],
        ['số lượng 11', [{productId, quantity: 11}]],
        ['số lượng là chuỗi', [{productId, quantity: '2'}]],
        ['trùng sản phẩm', [body.items[0], body.items[0]]],
        ['phần tử null', [null]],
    ];
    for (const [name, items] of cases) {
        it(`từ chối items: ${name}`, () => {
            assert.throws(
                () => parseOrderBody({...body, items}),
                (err) => err.status === 422 && Boolean(err.fields.items),
            );
        });
    }
});
