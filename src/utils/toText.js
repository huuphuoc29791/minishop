// Chỉ nhận chuỗi, loại khác thành ''. Dùng cho MỌI giá trị đọc từ req.body
// trước khi đưa vào truy vấn. Body JSON gửi được cả object: { "email": { "$gt": "" } }
const toText = (value) => (typeof value === 'string' ? value : '');

export default toText;
