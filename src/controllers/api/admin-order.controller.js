import * as orderService from '../../services/order.service.js';
import {toAdminOrderJson} from '../../utils/toOrderJson.js';
import {parseOrderQuery, parseStatusBody} from '../../validators/order.validator.js';

// GET /api/v1/admin/orders?status=&page=&limit=
export const index = async (req, res) => {
    const {limit, ...filters} = parseOrderQuery(req.query);
    const {orders, pagination} = await orderService.listOrders(filters, limit);
    const {page, total, totalPages} = pagination;
    res.json({
        data: orders.map(toAdminOrderJson),
        meta: {page, limit, total, totalPages},
    });
};

// PATCH /api/v1/admin/orders/:id/status   { "status": "confirmed" }
export const updateStatus = async (req, res) => {
    await orderService.updateOrderStatus(req.id, parseStatusBody(req.body));
    const order = await orderService.getOrderById(req.id); // kèm tên khách hàng
    res.json({data: toAdminOrderJson(order)});
};
