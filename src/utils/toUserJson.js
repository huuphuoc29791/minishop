// Document người dùng → object trả về cho API. Không bao giờ có passwordHash
const toUserJson = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
});

export default toUserJson;
