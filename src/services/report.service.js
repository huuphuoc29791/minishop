import Order from '../models/order.model.js';

const TIMEZONE = 'Asia/Ho_Chi_Minh';
const MONTHS = 6;

// 6 tháng gần nhất theo giờ Việt Nam: ['2026-07', ..., '2026-12']
const getRecentMonths = (now = new Date()) => {
    // Định dạng sv-SE cho ra 'YYYY-MM-DD', dễ tách
    const today = new Intl.DateTimeFormat('sv-SE', {timeZone: TIMEZONE}).format(now);
    const [year, month] = today.split('-').map(Number);
    return Array.from({length: MONTHS}, (_, i) =>
        new Date(Date.UTC(year, month - MONTHS + i, 1)).toISOString().slice(0, 7));
};

// Báo cáo cho Dashboard, chỉ tính đơn ĐÃ GIAO trong 6 tháng gần nhất
export const getSalesReport = async () => {
    const months = getRecentMonths();
    const from = new Date(`${months[0]}-01T00:00:00+07:00`);
    const match = {$match: {status: 'delivered', createdAt: {$gte: from}}};

    const [rows, topProducts] = await Promise.all([
        Order.aggregate([
            match,
            {
                $group: {
                    _id: {
                        $dateToString: {date: '$createdAt', format: '%Y-%m', timezone: TIMEZONE},
                    },
                    revenue: {$sum: '$totalAmount'},
                },
            },
        ]),
        Order.aggregate([
            match,
            {$unwind: '$items'},
            {
                $group: {
                    _id: '$items.productId',
                    name: {$first: '$items.productName'},
                    quantity: {$sum: '$items.quantity'},
                    revenue: {$sum: {$multiply: ['$items.unitPrice', '$items.quantity']}},
                },
            },
            {$sort: {quantity: -1, revenue: -1, _id: 1}},
            {$limit: 5},
        ]),
    ]);

    // Tháng không có đơn nào thì $group không trả về → tự điền 0
    const revenueByMonth = new Map(rows.map((row) => [row._id, row.revenue]));
    const monthly = months.map((month) => ({
        month, revenue: revenueByMonth.get(month) ?? 0,
    }));
    return {
        monthly,
        maxRevenue: Math.max(...monthly.map((row) => row.revenue), 1), // tránh chia cho 0
        topProducts,
    };
};
