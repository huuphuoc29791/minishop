// Chuyển tên sản phẩm thành slug: 'Bàn phím cơ' → 'ban-phim-co'
const slugify = (text) =>
    text
        .normalize('NFD')                 // tách dấu khỏi chữ cái
        .replace(/[̀-ͯ]/g, '')              // bỏ các dấu
        .replace(/đ/g, 'd').replace(/Đ/g, 'D')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')      // ký tự khác chữ/số → '-'
        .replace(/^-+|-+$/g, '');         // bỏ '-' ở đầu và cuối

export default slugify;
