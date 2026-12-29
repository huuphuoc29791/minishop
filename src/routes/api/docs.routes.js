import path from 'node:path';
import {readFileSync} from 'node:fs';
import {Router} from 'express';
import swaggerUi from 'swagger-ui-express';
import {parse} from 'yaml';
import {ROOT_DIR} from '../../config/paths.js';

// Đọc tài liệu MỘT lần khi khởi động. Sửa file YAML thì phải khởi động lại server
const file = path.join(ROOT_DIR, 'docs', 'openapi.yaml');
const openapi = parse(readFileSync(file, 'utf8'));

const router = Router();

router.use('/', swaggerUi.serve, swaggerUi.setup(openapi, {
    customSiteTitle: 'MiniShop API',
}));

export default router;
