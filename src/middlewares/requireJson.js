import createHttpError from '../utils/createHttpError.js';

// API chỉ nhận JSON. Thiếu body hoặc sai Content-Type → 415
const requireJson = (req, res, next) => {
    if (!req.is('application/json')) {
        return next(createHttpError(415, 'Hãy gửi body với Content-Type: application/json'));
    }
    next();
};

export default requireJson;
