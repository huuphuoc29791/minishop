import createHttpError from '../utils/createHttpError.js';
import describeError from '../utils/describeError.js';
import toFormErrors from '../utils/toFormErrors.js';

// Mã lỗi cho CHƯƠNG TRÌNH đọc. Câu chữ trong message có thể đổi, mã thì không
const CODES = {
    400: 'BAD_REQUEST',
    401: 'UNAUTHENTICATED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
    413: 'PAYLOAD_TOO_LARGE',
    415: 'UNSUPPORTED_MEDIA_TYPE',
    422: 'VALIDATION_ERROR',
    429: 'TOO_MANY_REQUESTS',
};

// Tên trường trong Schema khác với tên trường của API
const API_FIELDS = {category: 'categoryId'};

// Error middleware của API: LUÔN trả JSON, cùng một cấu trúc cho mọi lỗi
export const apiErrorHandler = (err, req, res, next) => {
    const {status, message} = describeError(err);
    const error = {code: err.apiCode ?? CODES[status] ?? 'BAD_REQUEST', message};
    if (status >= 500) {
        error.code = 'INTERNAL_ERROR';
        // Người dùng gửi mã này, ta tìm đúng dòng log.
        // Không dùng req.id: ở route có :id, validateId đã ghi đè bằng id trên URL
        error.requestId = res.get('X-Request-Id');
        res.err = err; // requestLogger ghi kèm stack trace vào dòng log
    }
    // Chuẩn HTTP yêu cầu: response 401 phải cho biết cách xác thực
    if (status === 401) res.set('WWW-Authenticate', 'Bearer');

    // Lỗi do dữ liệu nhập: kèm danh sách từng trường, dùng lại toFormErrors của buổi 8
    const fields = toFormErrors(err);
    if (fields) {
        error.details = Object.entries(fields).map(([field, text]) => ({
            field: API_FIELDS[field] ?? field,
            message: text,
        }));
    }
    res.status(status).json({error});
};

// 404 của API: không có endpoint nào khớp
export const apiNotFound = (req, res, next) => {
    next(createHttpError(404, `Không có endpoint: ${req.method} ${req.originalUrl}`));
};
