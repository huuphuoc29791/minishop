import compression from 'compression';
import express from 'express';
import methodOverride from 'method-override';
import {IS_PRODUCTION, TRUST_PROXY} from './config/env.js';
import {PUBLIC_DIR, VIEWS_DIR, BOOTSTRAP_DIR, UPLOAD_DIR} from './config/paths.js';
import sessionMiddleware from './config/session.js';
import securityHeaders from './middlewares/securityHeaders.js';
import {allowCrossOriginImages, apiCors} from './middlewares/cors.js';
import {globalLimiter} from './middlewares/rateLimit.js';
import {csrfProtection, loadCsrfToken} from './middlewares/csrf.js';
import requestLogger from './middlewares/requestLogger.js';
import loadFlash from './middlewares/loadFlash.js';
import loadCurrentUser from './middlewares/loadCurrentUser.js';
import setLocals from './middlewares/setLocals.js';
import notFound from './middlewares/notFound.js';
import errorHandler from './middlewares/errorHandler.js';
import {apiErrorHandler, apiNotFound} from './middlewares/apiErrorHandler.js';
import healthRouter from './routes/health.routes.js';
import apiV1Router from './routes/api/v1/index.js';
import apiDocsRouter from './routes/api/docs.routes.js';
import homeRouter from './routes/web/home.routes.js';
import productRouter from './routes/web/product.routes.js';
import categoryRouter from './routes/web/category.routes.js';
import authRouter from './routes/web/auth.routes.js';
import userRouter from './routes/web/user.routes.js';
import cartRouter from './routes/web/cart.routes.js';
import orderRouter from './routes/web/order.routes.js';
import adminRouter from './routes/web/admin.routes.js';
import {ORDER_STATUS} from './models/order.model.js';
import pageUrl from './utils/pageUrl.js';

const app = express();

// 1. Cấu hình EJS
app.set('view engine', 'ejs');
app.set('views', VIEWS_DIR);
// Tin header X-Forwarded-* do đúng TRUST_PROXY proxy gần nhất gắn vào
app.set('trust proxy', TRUST_PROXY);

// 2. Biến dùng chung cho mọi view, trong suốt vòng đời ứng dụng
app.locals.shopName = 'MiniShop';
app.locals.formatPrice = (value) => `${value.toLocaleString('vi-VN')} ₫`;
app.locals.pageUrl = pageUrl; // tạo link phân trang trong view
app.locals.orderStatus = ORDER_STATUS; // nhãn, màu trạng thái đơn hàng

// 3. Middleware dùng chung cho website và API
app.use(requestLogger); // → req.id, req.log
app.use(securityHeaders); // đặt TRƯỚC file tĩnh để ảnh, CSS cũng có header bảo mật
app.use('/health', healthRouter); // trước limiter, session: nhẹ và luôn trả lời
app.use(compression()); // nén HTML, CSS, JS, JSON trước khi gửi
app.use(['/images', '/uploads'], allowCrossOriginImages);
// Development: 0, sửa CSS là thấy ngay. Production: trình duyệt giữ lại để dùng
app.use(express.static(PUBLIC_DIR, {maxAge: IS_PRODUCTION ? '1h' : 0}));
app.use('/vendor/bootstrap', express.static(BOOTSTRAP_DIR, {
    maxAge: IS_PRODUCTION ? '7d' : 0,
}));
// Tên ảnh là UUID, đổi ảnh là đổi tên → giữ 1 năm, không cần hỏi lại
app.use('/uploads', express.static(UPLOAD_DIR, {maxAge: '1y', immutable: true}));
app.use('/api', apiCors); // trước limiter: response 429 cũng phải có header CORS
app.use(globalLimiter); // sau file tĩnh: tải ảnh, CSS không bị tính
app.use(express.json());

// 4. REST API: đứng TRƯỚC session. API nhận biết người dùng bằng Access Token,
// không đọc session, không cần CSRF Token
app.use('/api/docs', apiDocsRouter);
app.use('/api/v1', apiV1Router);
app.use('/api', apiNotFound);

// 5. Middleware chỉ dành cho website
app.use(express.urlencoded({extended: false}));
app.use(methodOverride('_method')); // POST ...?_method=PUT → PUT
app.use(sessionMiddleware); // → req.session
app.use(loadCurrentUser); // → req.user, res.locals.currentUser
app.use(loadFlash); // → res.locals.flash
app.use(loadCsrfToken); // → res.locals.csrfToken() cho các form
app.use(setLocals);

// 6. Router của trang web. /admin đứng trước csrfProtection vì có form upload,
// router này tự gắn csrfProtection bên trong
app.use('/admin', adminRouter);
app.use(csrfProtection); // bảo vệ MỌI route bên dưới
app.use('/', homeRouter);
app.use('/products', productRouter);
app.use('/categories', categoryRouter);
app.use('/', authRouter); // /register, /login, /logout
app.use('/users', userRouter);
app.use('/cart', cartRouter);
app.use('/orders', orderRouter);

// 7. 404 và xử lý lỗi. Lỗi của /api trả JSON, còn lại hiện trang lỗi
app.use(notFound);
app.use('/api', apiErrorHandler);
app.use(errorHandler);

export default app;
