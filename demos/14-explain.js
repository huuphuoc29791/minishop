// Index có hợp với truy vấn hay không? Thử trên 50.000 sản phẩm giả.
// Chạy: node --env-file=.env demos/14-explain.js
// Dùng collection riêng "demo_explain", xong thì xóa, không đụng tới dữ liệu thật
import mongoose from 'mongoose';
import {connectDB, disconnectDB} from '../src/config/db.js';

await connectDB();
const demo = mongoose.connection.collection('demo_explain');
await demo.drop();
await demo.insertMany(Array.from({length: 50_000}, (_, i) => ({
    name: `Sản phẩm ${i}`,
    isActive: i % 10 !== 0, // 10% đang ẩn
    createdAt: new Date(2026, 0, 1, 0, i % 5000),
})));

// Cây kế hoạch thực thi → 'LIMIT ← FETCH ← IXSCAN'
const stages = (stage) =>
    (stage ? [stage.stage, ...stages(stage.inputStage)] : []);

const explain = async (label) => {
    // Đúng truy vấn của trang danh sách: đang bán, mới nhất trước, 12 sản phẩm
    const plan = await demo.find({isActive: true})
        .sort({createdAt: -1, _id: -1})
        .limit(12)
        .explain('executionStats');
    const {totalDocsExamined, executionTimeMillis} = plan.executionStats;
    console.log(label);
    console.log(`   ${stages(plan.queryPlanner.winningPlan).join(' ← ')}`);
    console.log(`   đọc ${totalDocsExamined} document, ${executionTimeMillis} ms`);
};

await explain('1. Không có index');
await demo.createIndex({createdAt: -1});
await explain('2. { createdAt: -1 }');
await demo.createIndex({isActive: 1, createdAt: -1, _id: -1});
await explain('3. { isActive: 1, createdAt: -1, _id: -1 }');

await demo.drop();
await disconnectDB();
