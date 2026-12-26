// Thông báo khi không đủ hàng, dùng chung cho giỏ hàng và đặt hàng
const stockMessage = ({name, stock}) =>
    (stock > 0 ? `${name} chỉ còn ${stock} sản phẩm` : `${name} đã hết hàng`);

export default stockMessage;
