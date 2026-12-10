import Category from '../models/Category.js';
import { buildTree, expandCategoryIds, isDescendant } from '../utils/categoryTree.js';
import { serializeCategory } from '../utils/serializers.js';
import { compareByName } from '../utils/sort.js';

class MongoCategoryRepository {
    async getAll() {
        const categories = await Category.find();

        return categories
            .map(serializeCategory)
            .sort(compareByName);
    }

    async getById(id) {
        const category = await Category.findById(id);

        return category ? serializeCategory(category) : null;
    }

    getByIds(ids) {
        return Category.find({ _id: { $in: ids } });
    }

    async getTree({ onlyEnabled = false } = {}) {
        const categories = await Category.find().lean();

        return buildTree(categories, { onlyEnabled });
    }

    async create(data) {
        const category = await Category.create(data);

        return serializeCategory(category);
    }

    async update(id, data) {
        const category = await Category.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true });

        return category ? serializeCategory(category) : null;
    }

    async remove(id) {
        return Category.findByIdAndDelete(id);
    }

    hasChildren(id) {
        return Category.exists({ parentId: id });
    }

    slugExists(slug, excludeId = null) {
        const filter = { slug };

        if (excludeId) {
            filter._id = { $ne: excludeId };
        }

        return Category.exists(filter);
    }

    async hasAncestor(id, candidateId) {
        const all = await Category.find({}, '_id parentId').lean();
        const flat = all.map(c => ({ id: String(c._id), parentId: c.parentId ? String(c.parentId) : null }));

        return isDescendant(flat, String(id), String(candidateId));
    }

    // IDs de las categorías recibidas + todas sus subcategorías
    async getIdsWithDescendants(ids) {
        if (!ids.length) {
            return [];
        }

        const all = await Category.find({}, '_id parentId').lean();
        const flat = all.map(c => ({ id: String(c._id), parentId: c.parentId ? String(c.parentId) : null }));

        return expandCategoryIds(flat, ids);
    }
}

export function getCategoryRepository() {
    return new MongoCategoryRepository();
}
