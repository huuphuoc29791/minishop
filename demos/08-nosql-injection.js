// NoSQL Injection. Chạy: node --env-file=.env demos/08-nosql-injection.js
import {connectDB, disconnectDB} from '../src/config/db.js';
import User from '../src/models/user.model.js';
import toText from '../src/utils/toText.js';

await connectDB();

// Kẻ tấn công gửi JSON này tới một API quên kiểm tra kiểu dữ liệu
const body = JSON.parse('{ "email": { "$gt": "" } }');

const show = async (label, query) => {
    try {
        const user = await query;
        console.log(label, user ? `LỘ tài khoản ${user.email}` : 'không tìm thấy');
    } catch (err) {
        console.log(label, `bị chặn (${err.name})`);
    }
};

// 1. Đưa thẳng vào truy vấn: email lớn hơn chuỗi rỗng → khớp MỌI tài khoản
await show('1. Không kiểm tra  :', User.findOne({email: body.email}));

// 2. Ép về chuỗi: object thành '' → không khớp ai
await show('2. toText          :', User.findOne({email: toText(body.email)}));

// 3. sanitizeFilter: Mongoose coi { $gt: '' } là GIÁ TRỊ, không phải toán tử
await show('3. sanitizeFilter  :',
    User.findOne({email: body.email}).setOptions({sanitizeFilter: true}));

await disconnectDB();
