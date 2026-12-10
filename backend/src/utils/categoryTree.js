import { serializeCategory } from './serializers.js';
import { compareByName } from './sort.js';

export function isDescendant(categories, categoryId, candidateId) {
    if (String(categoryId) === String(candidateId)) {
        return true;
    }

    const children = categories.filter(c => c.parentId === String(categoryId));

    return children.some(child => isDescendant(categories, child.id, candidateId));
}

// Devuelve la categoría indicada junto con todos sus descendientes, sin importar
// la profundidad. Se usa para que al filtrar por una categoría padre también
// aparezcan los productos cargados en sus subcategorías.
export function expandCategoryIds(categories, categoryIds) {
    const result = new Set(categoryIds.map(id => String(id)));
    const childrenByParent = new Map();

    for (const category of categories) {
        if (!category.parentId) {
            continue;
        }

        const parentId = String(category.parentId);
        const childId = String(category.id);

        if (!childrenByParent.has(parentId)) {
            childrenByParent.set(parentId, []);
        }

        childrenByParent.get(parentId).push(childId);
    }

    const pending = [...result];

    while (pending.length) {
        const current = pending.pop();
        const children = childrenByParent.get(current) || [];

        for (const childId of children) {
            if (!result.has(childId)) {
                result.add(childId);
                pending.push(childId);
            }
        }
    }

    return [...result];
}

function sortNodes(nodes) {
    nodes.sort(compareByName);

    for (const node of nodes) {
        if (node.children) {
            sortNodes(node.children);
        }
    }
}

function filterEnabled(nodes) {
    return nodes
        .filter(n => n.isEnabled !== false)
        .map(n => ({
            ...n,
            children: n.children ? filterEnabled(n.children) : []
        }));
}

export function buildTree(categories, { onlyEnabled = false } = {}) {
    const nodes = categories.map(cat => serializeCategory(cat));
    const nodeMap = new Map(nodes.map(n => [n.id, n]));
    const roots = [];

    for (const node of nodes) {
        if (onlyEnabled && node.isEnabled === false) {
            continue;
        }

        const parentId = node.parentId;
        if (parentId && nodeMap.has(parentId)) {
            const parent = nodeMap.get(parentId);

            if (!parent.children) {
                parent.children = [];
            }

            parent.children.push(node);
        } else {
            roots.push(node);
        }
    }

    if (onlyEnabled) {
        const filtered = filterEnabled(roots);
        sortNodes(filtered);
        return filtered;
    }

    sortNodes(roots);
    return roots;
}