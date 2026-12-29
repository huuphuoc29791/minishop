// Làm cho index trong MongoDB khớp với Schema: tạo index mới, XÓA index không còn khai báo.
// Chạy: npm run db:indexes
import mongoose from 'mongoose';
import {connectDB, disconnectDB} from '../src/config/db.js';
import '../src/models/order.model.js';
import '../src/models/product.model.js';
import '../src/models/refresh-token.model.js';
import '../src/models/user.model.js';

try {
    await connectDB();
    for (const Model of Object.values(mongoose.models)) {
        const dropped = await Model.syncIndexes();
        const names = Object.keys(await Model.collection.indexInformation());
        console.log(`${Model.modelName}: ${names.join(', ')}`);
        if (dropped.length > 0) console.log(`  đã xóa: ${dropped.join(', ')}`);
    }
} catch (err) {
    console.error('Thất bại:', err.message);
    process.exitCode = 1;
} finally {
    await disconnectDB();
}
