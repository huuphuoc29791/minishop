import path from 'node:path';
import {randomUUID} from 'node:crypto';
import multer from 'multer';
import {PRODUCT_IMAGE_DIR} from '../config/paths.js';

export const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

// Allowlist loại file → đuôi file DO SERVER đặt (không dùng đuôi người dùng gửi)
const EXTENSIONS = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
};

const storage = multer.diskStorage({
    // Truyền chuỗi: Multer tự tạo thư mục nếu chưa có
    destination: PRODUCT_IMAGE_DIR,
    // Tên file an toàn, không trùng: 3f0c...-....jpg
    filename: (req, file, cb) => cb(null, randomUUID() + EXTENSIONS[file.mimetype]),
});

const fileFilter = (req, file, cb) => {
    if (Object.hasOwn(EXTENSIONS, file.mimetype)) return cb(null, true);
    const name = path.basename(file.originalname);
    const error = new Error(`"${name}" không phải ảnh JPG, PNG hoặc WebP`);
    error.code = 'INVALID_FILE_TYPE';
    cb(error);
};

const upload = multer({
    storage,
    fileFilter,
    defParamCharset: 'utf8', // đọc đúng tên file tiếng Việt trong originalname
    limits: {
        fileSize: MAX_FILE_SIZE, files: MAX_IMAGES, fields: 20, fieldNestingDepth: 1,
    },
}).array('images', MAX_IMAGES); // <input type="file" name="images" multiple>

const MESSAGES = {
    LIMIT_FILE_SIZE: 'Mỗi ảnh tối đa 2MB',
    LIMIT_FILE_COUNT: `Chỉ được chọn tối đa ${MAX_IMAGES} ảnh`,
    LIMIT_UNEXPECTED_FILE: `Chỉ được chọn tối đa ${MAX_IMAGES} ảnh`,
};

// Gọi Multer bên trong middleware của mình để lỗi do người dùng (sai loại, quá lớn)
// được hiển thị trên form thay vì ra trang lỗi. Multer tự xóa các file đã ghi dở.
const uploadProductImages = (req, res, next) => {
    upload(req, res, (err) => {
        if (!err) return next();
        const message = err.code === 'INVALID_FILE_TYPE'
            ? err.message
            : MESSAGES[err.code];
        if (!message) return next(err); // lỗi khác (hết dung lượng đĩa...) → errorHandler
        req.uploadError = message;
        next();
    });
};

export default uploadProductImages;
