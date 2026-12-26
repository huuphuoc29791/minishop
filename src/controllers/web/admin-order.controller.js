import {ORDER_STATUS, STATUS_FLOW} from '../../models/order.model.js';
import * as orderService from '../../services/order.service.js';
import flashRedirect from '../../utils/flashRedirect.js';
import toText from '../../utils/toText.js';

const PAGE_SIZE = 10;

// GET /admin/orders?status=...&page=...
export const index = async (req, res) => {
    const status = toText(req.query.status);
    const page = Number(toText(req.query.page));
    const filters = {
        status: Object.hasOwn(ORDER_STATUS, status) ? status : '', // allowlist
        page: Number.isSafeInteger(page) && page >= 1 ? page : 1,
    };
    const {orders, pagination} = await orderService.listOrders(filters, PAGE_SIZE);
    res.render('admin/orders/index', {
        title: 'Quản lý đơn hàng', orders, pagination, filters,
    });
};

// GET /admin/orders/:id
export const show = async (req, res) => {
    const order = await orderService.getOrderById(req.id);
    res.render('admin/orders/show', {
        title: `Đơn hàng ${order.code}`, order, nextStatuses: STATUS_FLOW[order.status],
    });
};

// PUT /admin/orders/:id/status   (status)
export const updateStatus = async (req, res) => {
    const url = `/admin/orders/${req.id}`;
    try {
        await orderService.updateOrderStatus(req.id, toText(req.body?.status));
    } catch (err) {
        if (err.status !== 409) throw err;
        return flashRedirect(req, res, url, err.message, 'danger');
    }
    await flashRedirect(req, res, url, 'Đã cập nhật trạng thái đơn hàng');
};
