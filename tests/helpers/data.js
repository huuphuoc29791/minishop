import request from 'supertest';
import app from '../../src/app.js';
import Category from '../../src/models/category.model.js';
import Product from '../../src/models/product.model.js';
import User from '../../src/models/user.model.js';
import {hashPassword} from '../../src/utils/password.js';

export const PASSWORD = 'matkhau123';
const passwordHash = await hashPassword(PASSWORD); // băm một lần, dùng cho mọi test

// Tạo thẳng trong database vì API không cho đăng ký tài khoản admin hoặc bị khóa
export const createUser = (data = {}) =>
    User.create({name: 'Khách Test', email: 'khach@test.vn', passwordHash, ...data});

export const createAdmin = () =>
    createUser({name: 'Admin Test', email: 'admin@test.vn', role: 'admin'});

// Đăng nhập thật qua API, trả về header để gửi kèm request
export const login = async (user) => {
    const res = await request(app)
        .post('/api/v1/auth/login')
        .send({email: user.email, password: PASSWORD});
    return {Authorization: `Bearer ${res.body.data.accessToken}`};
};

export const createCategory = (name = 'Phụ kiện') => Category.create({name});

export const createProduct = async (data = {}) => Product.create({
    name: 'Chuột Test',
    price: 100000,
    stock: 5,
    category: data.category ?? await createCategory(),
    ...data,
});
