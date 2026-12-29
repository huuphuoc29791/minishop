import * as orderService from '../../services/order.service.js';
import toOrderJson from '../../utils/toOrderJson.js';
import {parseOrderBody} from '../../validators/order.validator.js';

// POST /api/v1/orders. userId lấy từ token, KHÔNG lấy từ body
export const store = async (req, res) => {
    const data = parseOrderBody(req.body);
    const order = await orderService.createOrder({...data, userId: req.user.id});
    res.status(201).json({data: toOrderJson(order)});
};

// GET /api/v1/orders/me
export const listMine = async (req, res) => {
    const orders = await orderService.listMyOrders(req.user.id);
    res.json({data: orders.map(toOrderJson)});
};
