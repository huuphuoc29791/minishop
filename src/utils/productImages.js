import path from 'node:path';
import {unlink} from 'node:fs/promises';
import logger from '../config/logger.js';
import {PRODUCT_IMAGE_DIR} from '../config/paths.js';

// File của Multer → đường dẫn lưu trong database, dùng được ngay cho <img src>
export const toImagePath = (file) => `/uploads/products/${file.filename}`;

// Xóa file ảnh trên đĩa. Không bao giờ ném lỗi: thiếu một file ảnh
// không được phép làm hỏng thao tác chính (lưu, xóa sản phẩm)
export const removeImages = async (imagePaths) => {
    await Promise.all(
        imagePaths.map(async (imagePath) => {
            try {
                // basename: chỉ lấy tên file, luôn nằm trong PRODUCT_IMAGE_DIR
                await unlink(path.join(PRODUCT_IMAGE_DIR, path.basename(imagePath)));
            } catch (err) {
                logger.warn(`Không xóa được ảnh ${imagePath}: ${err.code}`);
            }
        }),
    );
};
