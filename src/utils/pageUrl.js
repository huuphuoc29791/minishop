// Tạo Query String cho link phân trang, GIỮ NGUYÊN bộ lọc đang chọn.
// pageUrl({ q: 'dell', sort: 'price-asc' }, 2) → '?q=dell&sort=price-asc&page=2'
const pageUrl = (filters, page) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries({...filters, page})) {
        if (value !== '' && value !== null) params.set(key, value);
    }
    return `?${params}`;
};

export default pageUrl;
