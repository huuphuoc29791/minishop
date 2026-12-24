// Encoding, Encryption, Hashing và Salt. Chạy: node demos/06-hashing.js
import {
    createCipheriv, createDecipheriv, createHash, randomBytes,
} from 'node:crypto';
import bcrypt from 'bcrypt';

const password = 'matkhau123';

// 1. Encoding: đổi cách biểu diễn, ai cũng giải ngược được, KHÔNG cần khóa
const encoded = Buffer.from(password).toString('base64');
console.log('1. Base64:', encoded, '→', Buffer.from(encoded, 'base64').toString());

// 2. Encryption: giải ngược được NẾU có khóa
const key = randomBytes(32);
const iv = randomBytes(12);
const cipher = createCipheriv('aes-256-gcm', key, iv);
const encrypted = Buffer.concat([cipher.update(password), cipher.final()]);
const decipher = createDecipheriv('aes-256-gcm', key, iv);
decipher.setAuthTag(cipher.getAuthTag());
console.log('2. AES:', encrypted.toString('hex'), '→',
    decipher.update(encrypted).toString() + decipher.final().toString());

// 3. Hash nhanh, không salt: hai người cùng mật khẩu → cùng hash
const sha256 = (text) => createHash('sha256').update(text).digest('hex');
console.log('3. SHA-256 giống nhau?', sha256(password) === sha256(password));

// 4. bcrypt: salt ngẫu nhiên nằm trong hash → mỗi lần một kết quả khác
const hashA = await bcrypt.hash(password, 12);
const hashB = await bcrypt.hash(password, 12);
console.log('4. bcrypt A:', hashA);
console.log('   bcrypt B:', hashB);

// 5. Kiểm tra: compare() đọc salt từ hash rồi băm lại mật khẩu vừa nhập
console.log('5. Đúng mật khẩu:', await bcrypt.compare(password, hashA),
    '| Sai mật khẩu:', await bcrypt.compare('Matkhau123', hashA));

// 6. Cost tăng 1 → chậm gấp đôi
for (const cost of [10, 12, 14]) {
    const start = Date.now();
    await bcrypt.hash(password, cost);
    console.log(`6. cost ${cost}: ${Date.now() - start}ms`);
}
