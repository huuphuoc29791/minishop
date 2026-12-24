// Ghi log mỗi request: method, URL, status code và thời gian xử lý
const logger = (req, res, next) => {
    const start = Date.now();

    // Sự kiện 'finish' xảy ra khi response đã được gửi xong
    res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
    });

    next();
};

export default logger;
