import {isObjectIdOrHexString} from 'mongoose';
import createHttpError from '../utils/createHttpError.js';

// Kiểm tra req.params.id là ObjectId hợp lệ (chuỗi 24 ký tự hex).
// Hợp lệ: lưu vào req.id rồi đi tiếp. Không hợp lệ: chuyển lỗi 400.
const validateId = (req, res, next) => {
    const {id} = req.params;
    if (!isObjectIdOrHexString(id)) {
        return next(createHttpError(400, `ID không hợp lệ: ${id}`));
    }
    req.id = id;
    next();
};

export default validateId;
