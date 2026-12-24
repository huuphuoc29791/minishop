import createHttpError from '../utils/createHttpError.js';

// Kiểm tra req.params.id là số nguyên dương.
// Hợp lệ: lưu số vào req.id rồi đi tiếp. Không hợp lệ: chuyển lỗi 400.
const validateId = (req, res, next) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return next(createHttpError(400, `ID không hợp lệ: ${req.params.id}`));
    }
    req.id = id;
    next();
};

export default validateId;
