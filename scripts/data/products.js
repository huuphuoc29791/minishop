// Dữ liệu mẫu sản phẩm. Trường category ghi SLUG của danh mục,
// script seed sẽ đổi thành ObjectId thật sau khi tạo danh mục.
export const products = [
    {
        name: 'Laptop Dell XPS 13', price: 28990000, stock: 8, category: 'laptop',
        description: 'Laptop mỏng nhẹ, màn hình 13 inch',
        specs: [
            {label: 'CPU', value: 'Intel Core Ultra 7'},
            {label: 'RAM', value: '16GB'},
            {label: 'Ổ cứng', value: '512GB SSD'},
        ],
    },
    {
        name: 'MacBook Air M3', price: 27490000, stock: 0, category: 'laptop',
        description: 'Chip Apple M3, pin dùng cả ngày',
        specs: [
            {label: 'CPU', value: 'Apple M3'},
            {label: 'RAM', value: '16GB'},
            {label: 'Ổ cứng', value: '256GB SSD'},
        ],
    },
    {
        name: 'iPhone 16', price: 22990000, stock: 12, category: 'dien-thoai',
        description: 'Màn hình 6.1 inch, camera 48MP',
        specs: [
            {label: 'Màn hình', value: '6.1 inch'},
            {label: 'Bộ nhớ', value: '128GB'},
        ],
    },
    {
        name: 'Samsung Galaxy S25', price: 21990000, stock: 5, category: 'dien-thoai',
        description: 'Màn hình Dynamic AMOLED 2X',
        specs: [
            {label: 'Màn hình', value: '6.2 inch'},
            {label: 'Bộ nhớ', value: '256GB'},
        ],
    },
    {
        name: 'Chuột Logitech MX Master 3S', price: 2490000, stock: 30, category: 'phu-kien',
        description: 'Chuột không dây, cuộn siêu nhanh',
        specs: [{label: 'Kết nối', value: 'Bluetooth, USB receiver'}],
    },
    {
        name: 'Bàn phím cơ Keychron K2', price: 1990000, stock: 15, category: 'phu-kien',
        description: 'Bàn phím cơ 75%, kết nối Bluetooth',
        specs: [{label: 'Layout', value: '75%'}],
    },
];
