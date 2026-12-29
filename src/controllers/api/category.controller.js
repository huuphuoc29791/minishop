import * as categoryService from '../../services/category.service.js';
import toCategoryJson from '../../utils/toCategoryJson.js';
import {parseCategoryBody} from '../../validators/api.validator.js';

// GET /api/v1/categories
export const index = async (req, res) => {
    const categories = await categoryService.listCategories({onlyActive: true});
    res.json({data: categories.map(toCategoryJson)});
};

// GET /api/v1/categories/:id
export const show = async (req, res) => {
    const category = await categoryService.getCategoryById(req.id);
    res.json({data: toCategoryJson(category)});
};

// POST /api/v1/categories
export const store = async (req, res) => {
    const category = await categoryService.createCategory(parseCategoryBody(req.body));
    res.status(201)
        .location(`/api/v1/categories/${category.id}`)
        .json({data: toCategoryJson(category)});
};

// PATCH /api/v1/categories/:id
export const update = async (req, res) => {
    const category = await categoryService.updateCategory(
        req.id,
        parseCategoryBody(req.body),
    );
    res.json({data: toCategoryJson(category)});
};

// DELETE /api/v1/categories/:id. Còn sản phẩm → Service ném lỗi 409
export const destroy = async (req, res) => {
    await categoryService.deleteCategory(req.id);
    res.status(204).end();
};
