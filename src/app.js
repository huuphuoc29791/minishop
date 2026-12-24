import express from 'express';
import methodOverride from 'method-override';
import {PUBLIC_DIR, VIEWS_DIR, BOOTSTRAP_DIR, UPLOAD_DIR} from './config/paths.js';
import logger from './middlewares/logger.js';
import setLocals from './middlewares/setLocals.js';
import notFound from './middlewares/notFound.js';
import errorHandler from './middlewares/errorHandler.js';
import homeRouter from './routes/web/home.routes.js';
import productRouter from './routes/web/product.routes.js';
import categoryRouter from './routes/web/category.routes.js';
import adminRouter from './routes/web/admin.routes.js';
import pageUrl from './utils/pageUrl.js';

const app = express();

// 1. Cấu hình EJS
app.set('view engine', 'ejs');
app.set('views', VIEWS_DIR);

// 2. Biến dùng chung cho mọi view, trong suốt vòng đời ứng dụng
app.locals.shopName = 'MiniShop';
app.locals.formatPrice = (value) => `${value.toLocaleString('vi-VN')} ₫`;
app.locals.pageUrl = pageUrl; // tạo link phân trang trong view

// 3. Middleware
app.use(logger);
app.use(express.static(PUBLIC_DIR));
app.use('/vendor/bootstrap', express.static(BOOTSTRAP_DIR));
// Ảnh tải lên: nosniff → trình duyệt không tự đoán lại loại file
app.use('/uploads', express.static(UPLOAD_DIR, {
    setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff'),
}));
app.use(express.json());
app.use(express.urlencoded({extended: false}));
app.use(methodOverride('_method')); // POST ...?_method=PUT → PUT
app.use(setLocals);

// 4. Router
app.use('/', homeRouter);
app.use('/products', productRouter);
app.use('/categories', categoryRouter);
app.use('/admin', adminRouter);

// 5. 404 và xử lý lỗi
app.use(notFound);
app.use(errorHandler);

export default app;
