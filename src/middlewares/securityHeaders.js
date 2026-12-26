import helmet from 'helmet';
import {NODE_ENV} from '../config/env.js';

// Helmet gắn các HTTP header bảo mật vào mọi response.
// CSP mặc định chỉ cho chạy file JavaScript của chính website ('self'),
// chặn <script> viết thẳng trong HTML và thuộc tính onclick, onerror, onsubmit...
const securityHeaders = helmet({
    contentSecurityPolicy: {
        directives: {
            // Mặc định yêu cầu trình duyệt đổi HTTP thành HTTPS. Khi học dùng
            // http://localhost nên phải tắt, nếu không Safari sẽ không tải được CSS
            upgradeInsecureRequests: NODE_ENV === 'production' ? [] : null,
        },
    },
});

export default securityHeaders;
