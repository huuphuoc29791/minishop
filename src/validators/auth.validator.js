import {checkBody} from './api.validator.js';

const LOGIN_TYPES = {email: 'string', password: 'string'};
const REGISTER_TYPES = {name: 'string', ...LOGIN_TYPES};

// Thiếu trường nào thì coi là chuỗi rỗng, Service sẽ báo lỗi
export const parseLoginBody = (body) => {
    checkBody(body, LOGIN_TYPES);
    return {email: '', password: '', ...body};
};

export const parseRegisterBody = (body) => {
    checkBody(body, REGISTER_TYPES);
    const data = {name: '', email: '', password: '', ...body};
    // Ô "nhập lại mật khẩu" là việc của giao diện, API không cần nhận
    return {...data, confirmPassword: data.password};
};
