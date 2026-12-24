import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';

const COST = 12; // 2^12 vòng lặp, khoảng 0,2–0,3 giây mỗi lần băm

export const hashPassword = (password) => bcrypt.hash(password, COST);

export const verifyPassword = (password, hash) => bcrypt.compare(password, hash);

// Hash "giả" để so sánh khi email không tồn tại (xem auth.service.js)
export const DUMMY_HASH = await hashPassword(randomUUID());
