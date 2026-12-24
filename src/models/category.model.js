import {categories} from '../data/categories.js';
import slugify from '../utils/slugify.js';

let nextId = Math.max(0, ...categories.map((c) => c.id)) + 1;

const CategoryModel = {
    findAll: async () => [...categories],

    findById: async (id) => categories.find((c) => c.id === id) ?? null,

    create: async (data) => {
        const category = {id: nextId++, slug: slugify(data.name), ...data};
        categories.push(category);
        return category;
    },

    update: async (id, data) => {
        const category = categories.find((c) => c.id === id);
        if (!category) return null;
        Object.assign(category, data, {slug: slugify(data.name)});
        return category;
    },

    remove: async (id) => {
        const index = categories.findIndex((c) => c.id === id);
        if (index === -1) return false;
        categories.splice(index, 1);
        return true;
    },
};

export default CategoryModel;
