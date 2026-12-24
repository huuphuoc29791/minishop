import app from './src/app.js';
import {connectDB} from './src/config/db.js';
import {PORT} from './src/config/env.js';

// Kết nối database TRƯỚC, chỉ mở cổng khi kết nối thành công
try {
    await connectDB();
} catch (err) {
    console.error('Không kết nối được MongoDB:', err.message);
    process.exit(1);
}

app.listen(PORT, () => {
    console.log(`MiniShop chạy tại http://localhost:${PORT}`);
});
