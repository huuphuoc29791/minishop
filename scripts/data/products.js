// Dữ liệu mẫu sản phẩm. Trường category ghi SLUG của danh mục,
// script seed sẽ đổi thành ObjectId thật sau khi tạo danh mục.
// Buổi 9: 30 sản phẩm (10 laptop, 8 điện thoại, 12 phụ kiện), 4 hết hàng, 2 đang ẩn.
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
    {
        name: 'ASUS Zenbook 14 OLED', price: 25990000, stock: 7, category: 'laptop',
        description: 'Màn hình OLED 14 inch, nặng 1.2kg',
        specs: [{label: 'CPU', value: 'Intel Core Ultra 5'}, {label: 'RAM', value: '16GB'}],
    },
    {
        name: 'Lenovo ThinkPad E14', price: 19490000, stock: 10, category: 'laptop',
        description: 'Laptop văn phòng bền bỉ, bàn phím tốt',
        specs: [{label: 'CPU', value: 'Intel Core i5'}, {label: 'RAM', value: '16GB'}],
    },
    {
        name: 'Acer Aspire 5', price: 13990000, stock: 14, category: 'laptop',
        description: 'Laptop phổ thông cho sinh viên',
        specs: [{label: 'CPU', value: 'AMD Ryzen 5'}, {label: 'RAM', value: '8GB'}],
    },
    {
        name: 'HP Pavilion 15', price: 16990000, stock: 6, category: 'laptop',
        description: 'Màn hình 15.6 inch, đủ cổng kết nối',
        specs: [{label: 'CPU', value: 'Intel Core i5'}, {label: 'RAM', value: '16GB'}],
    },
    {
        name: 'MSI Gaming GF63', price: 18990000, stock: 0, category: 'laptop',
        description: 'Laptop gaming mỏng nhẹ',
        specs: [{label: 'CPU', value: 'Intel Core i5'}, {label: 'GPU', value: 'RTX 4050'}],
    },
    {
        name: 'MacBook Pro 14 M4', price: 39990000, stock: 4, category: 'laptop',
        description: 'Chip Apple M4, màn hình 120Hz',
        specs: [{label: 'CPU', value: 'Apple M4'}, {label: 'RAM', value: '16GB'}],
    },
    {
        name: 'LG Gram 16', price: 32990000, stock: 3, category: 'laptop',
        description: 'Màn hình 16 inch, nặng 1.2kg',
        specs: [{label: 'CPU', value: 'Intel Core Ultra 7'}, {label: 'RAM', value: '16GB'}],
    },
    {
        name: 'Dell Inspiron 14', price: 17490000, stock: 9, category: 'laptop',
        description: 'Laptop học tập, vỏ nhôm',
        specs: [{label: 'CPU', value: 'Intel Core i5'}, {label: 'RAM', value: '16GB'}],
    },
    {
        name: 'iPhone 16 Pro', price: 28990000, stock: 6, category: 'dien-thoai',
        description: 'Khung titan, camera tele 5x',
        specs: [{label: 'Màn hình', value: '6.3 inch'}, {label: 'Bộ nhớ', value: '256GB'}],
    },
    {
        name: 'iPhone 15', price: 17990000, stock: 11, category: 'dien-thoai',
        description: 'Dynamic Island, cổng USB-C',
        specs: [{label: 'Màn hình', value: '6.1 inch'}, {label: 'Bộ nhớ', value: '128GB'}],
    },
    {
        name: 'Xiaomi 14T', price: 11990000, stock: 13, category: 'dien-thoai',
        description: 'Camera Leica, sạc nhanh 67W',
        specs: [{label: 'Màn hình', value: '6.67 inch'}, {label: 'Bộ nhớ', value: '256GB'}],
    },
    {
        name: 'OPPO Reno12', price: 10990000, stock: 0, category: 'dien-thoai',
        description: 'Chụp chân dung AI',
        specs: [{label: 'Màn hình', value: '6.7 inch'}, {label: 'Bộ nhớ', value: '256GB'}],
    },
    {
        name: 'Google Pixel 9', price: 19990000, stock: 5, category: 'dien-thoai',
        description: 'Android gốc, camera tốt',
        specs: [{label: 'Màn hình', value: '6.3 inch'}, {label: 'Bộ nhớ', value: '128GB'}],
    },
    {
        name: 'Samsung Galaxy A56', price: 9490000, stock: 18, category: 'dien-thoai',
        description: 'Tầm trung, pin 5000mAh',
        specs: [{label: 'Màn hình', value: '6.7 inch'}, {label: 'Bộ nhớ', value: '128GB'}],
    },
    {
        name: 'Tai nghe Sony WH-CH720N', price: 2290000, stock: 16, category: 'phu-kien',
        description: 'Tai nghe chụp tai chống ồn',
        specs: [{label: 'Kết nối', value: 'Bluetooth'}],
    },
    {
        name: 'Tai nghe AirPods 4', price: 3290000, stock: 20, category: 'phu-kien',
        description: 'Tai nghe không dây của Apple',
        specs: [{label: 'Kết nối', value: 'Bluetooth'}],
    },
    {
        name: 'Chuột Logitech G102', price: 390000, stock: 45, category: 'phu-kien',
        description: 'Chuột gaming có dây',
        specs: [{label: 'Kết nối', value: 'USB'}],
    },
    {
        name: 'Bàn phím Logitech K380', price: 690000, stock: 28, category: 'phu-kien',
        description: 'Bàn phím nhỏ gọn, kết nối 3 thiết bị',
        specs: [{label: 'Kết nối', value: 'Bluetooth'}],
    },
    {
        name: 'Sạc nhanh Anker 65W', price: 890000, stock: 33, category: 'phu-kien',
        description: '3 cổng, sạc được laptop',
        specs: [{label: 'Công suất', value: '65W'}],
    },
    {
        name: 'Pin dự phòng Xiaomi 20000mAh', price: 790000, stock: 0, category: 'phu-kien',
        description: 'Sạc nhanh 2 chiều',
        specs: [{label: 'Dung lượng', value: '20000mAh'}],
    },
    {
        name: 'Cáp USB-C Baseus 1m', price: 129000, stock: 80, category: 'phu-kien',
        description: 'Cáp bọc dù, sạc nhanh 100W',
        specs: [{label: 'Chiều dài', value: '1m'}],
    },
    {
        name: 'Hub USB-C UGREEN 7 trong 1', price: 990000, stock: 17, category: 'phu-kien',
        description: 'HDMI 4K, USB 3.0, khe thẻ nhớ',
        specs: [{label: 'Số cổng', value: '7'}],
    },
    {
        name: 'Balo laptop Targus 15 inch', price: 750000, stock: 12, category: 'phu-kien',
        description: 'Chống nước nhẹ (tạm ngừng bán)',
        isActive: false,
        specs: [{label: 'Kích thước', value: '15 inch'}],
    },
    {
        name: 'Loa Bluetooth JBL Go 4', price: 1090000, stock: 22, category: 'phu-kien',
        description: 'Loa nhỏ gọn, chống nước (sắp mở bán)',
        isActive: false,
        specs: [{label: 'Kết nối', value: 'Bluetooth'}],
    },
];
