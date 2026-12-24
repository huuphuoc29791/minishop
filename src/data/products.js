// Sản phẩm của MiniShop (dữ liệu tạm trong bộ nhớ)
// Tên trường giống mô hình dữ liệu MongoDB sẽ dùng từ buổi 8
export const products = [
    {
        id: 1, name: 'Laptop Dell XPS 13', slug: 'laptop-dell-xps-13',
        price: 28990000, stock: 8, categoryId: 1, isActive: true,
        description: 'Laptop mỏng nhẹ, màn hình 13 inch',
    },
    {
        id: 2, name: 'MacBook Air M3', slug: 'macbook-air-m3',
        price: 27490000, stock: 0, categoryId: 1, isActive: true,
        description: 'Chip Apple M3, pin dùng cả ngày',
    },
    {
        id: 3, name: 'iPhone 16', slug: 'iphone-16',
        price: 22990000, stock: 12, categoryId: 2, isActive: true,
        description: 'Màn hình 6.1 inch, camera 48MP',
    },
    {
        id: 4, name: 'Samsung Galaxy S25', slug: 'samsung-galaxy-s25',
        price: 21990000, stock: 5, categoryId: 2, isActive: true,
        description: 'Màn hình Dynamic AMOLED 2X',
    },
    {
        id: 5, name: 'Chuột Logitech MX Master 3S', slug: 'chuot-logitech-mx-master-3s',
        price: 2490000, stock: 30, categoryId: 3, isActive: true,
        description: 'Chuột không dây, cuộn siêu nhanh',
    },
    {
        id: 6, name: 'Bàn phím cơ Keychron K2', slug: 'ban-phim-co-keychron-k2',
        price: 1990000, stock: 15, categoryId: 3, isActive: true,
        description: 'Bàn phím cơ 75%, kết nối Bluetooth',
    },
];
