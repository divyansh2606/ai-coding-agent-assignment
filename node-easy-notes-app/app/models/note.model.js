const mongoose = require('mongoose');

const NoteSchema = mongoose.Schema({
    title: {
        type: String,
        trim: true,
        default: ''
    },
    content: {
        type: String,
        default: ''
    },
    category: {
        type: String,
        trim: true,
        default: 'General'
    },
    folder: {
        type: String,
        trim: true,
        default: ''
    },
    subfolder: {
        type: String,
        trim: true,
        default: ''
    },
    tags: [{
        type: String,
        trim: true,
        lowercase: true
    }],
    color: {
        type: String,
        trim: true,
        default: '#ffffff'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium',
        lowercase: true,
        trim: true
    },
    isPinned: {
        type: Boolean,
        default: false
    },
    isArchived: {
        type: Boolean,
        default: false
    },
    isFavorite: {
        type: Boolean,
        default: false
    },
    isTrash: {
        type: Boolean,
        default: false
    },
    reminder: {
        type: Date,
        default: null
    },
    checklist: [{
        text: {
            type: String,
            trim: true,
            default: ''
        },
        completed: {
            type: Boolean,
            default: false
        }
    }],
    attachments: [{
        filename: { type: String, trim: true },
        url: { type: String, trim: true },
        fileType: { type: String, trim: true }
    }],
    version: {
        type: Number,
        default: 1
    }
}, {
    timestamps: true
});

NoteSchema.pre('save', function (next) {
    if (this.tags && Array.isArray(this.tags)) {
        this.tags = [...new Set(this.tags.map(tag => (tag ? String(tag).trim().toLowerCase() : '')).filter(Boolean))];
    }
    if (!this.isNew) {
        this.version = (this.version || 1) + 1;
    }
    next();
});

NoteSchema.index({
    title: 'text',
    content: 'text',
    tags: 'text',
    category: 'text',
    folder: 'text',
    subfolder: 'text'
}, {
    weights: {
        title: 15,
        tags: 8,
        category: 4,
        folder: 3,
        subfolder: 2,
        content: 1
    },
    name: 'NoteEnhancedTextIndex'
});

NoteSchema.index({ category: 1 });
NoteSchema.index({ tags: 1 });
NoteSchema.index({ folder: 1, subfolder: 1 });
NoteSchema.index({ color: 1 });
NoteSchema.index({ priority: 1 });
NoteSchema.index({ isPinned: -1, updatedAt: -1 });
NoteSchema.index({ isFavorite: -1, updatedAt: -1 });
NoteSchema.index({ isArchived: 1, isPinned: -1, updatedAt: -1 });
NoteSchema.index({ isTrash: 1, updatedAt: -1 });
NoteSchema.index({ reminder: 1 });

const parseBoolean = (value) => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') {
        const lower = value.trim().toLowerCase();
        if (lower === 'true') return true;
        if (lower === 'false') return false;
    }
    return undefined;
};

const buildFilter = (params = {}) => {
    const {
        query,
        search,
        category,
        tag,
        tags,
        folder,
        subfolder,
        color,
        priority,
        isPinned,
        isArchived = false,
        isFavorite,
        isTrash = false,
        hasReminder,
        hasChecklist,
        hasAttachments,
        startDate,
        endDate,
        dateField = 'updatedAt',
        useRegex = false
    } = params;

    const filter = {};

    const parsedArchived = parseBoolean(isArchived);
    if (typeof parsedArchived === 'boolean') {
        filter.isArchived = parsedArchived;
    }

    const parsedTrash = parseBoolean(isTrash);
    if (typeof parsedTrash === 'boolean') {
        filter.isTrash = parsedTrash;
    }

    const parsedPinned = parseBoolean(isPinned);
    if (typeof parsedPinned === 'boolean') {
        filter.isPinned = parsedPinned;
    }

    const parsedFavorite = parseBoolean(isFavorite);
    if (typeof parsedFavorite === 'boolean') {
        filter.isFavorite = parsedFavorite;
    }

    const parsedReminder = parseBoolean(hasReminder);
    if (parsedReminder === true) {
        filter.reminder = { $ne: null };
    } else if (parsedReminder === false) {
        filter.reminder = null;
    }

    const parsedChecklist = parseBoolean(hasChecklist);
    if (parsedChecklist === true) {
        filter['checklist.0'] = { $exists: true };
    } else if (parsedChecklist === false) {
        filter.checklist = { $size: 0 };
    }

    const parsedAttachments = parseBoolean(hasAttachments);
    if (parsedAttachments === true) {
        filter['attachments.0'] = { $exists: true };
    } else if (parsedAttachments === false) {
        filter.attachments = { $size: 0 };
    }

    if (priority) {
        const priorities = Array.isArray(priority) ? priority : String(priority).split(',').map(p => p.trim().toLowerCase()).filter(Boolean);
        if (priorities.length === 1) {
            filter.priority = priorities[0];
        } else if (priorities.length > 1) {
            filter.priority = { $in: priorities };
        }
    }

    if (category) {
        const categories = Array.isArray(category) ? category : String(category).split(',').map(c => c.trim()).filter(Boolean);
        if (categories.length === 1) {
            filter.category = categories[0];
        } else if (categories.length > 1) {
            filter.category = { $in: categories };
        }
    }

    if (folder !== undefined && folder !== null && folder !== '') {
        filter.folder = folder;
    }

    if (subfolder !== undefined && subfolder !== null && subfolder !== '') {
        filter.subfolder = subfolder;
    }

    if (color) {
        const colors = Array.isArray(color) ? color : String(color).split(',').map(c => c.trim()).filter(Boolean);
        if (colors.length === 1) {
            filter.color = colors[0];
        } else if (colors.length > 1) {
            filter.color = { $in: colors };
        }
    }

    const tagFilter = tag || tags;
    if (tagFilter) {
        if (Array.isArray(tagFilter)) {
            const cleaned = tagFilter.map(t => String(t).trim().toLowerCase()).filter(Boolean);
            if (cleaned.length === 1) {
                filter.tags = cleaned[0];
            } else if (cleaned.length > 1) {
                filter.tags = { $all: cleaned };
            }
        } else if (typeof tagFilter === 'string') {
            if (tagFilter.includes(',')) {
                const cleaned = tagFilter.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
                if (cleaned.length > 0) {
                    filter.tags = { $all: cleaned };
                }
            } else {
                const trimmed = tagFilter.trim().toLowerCase();
                if (trimmed) {
                    filter.tags = trimmed;
                }
            }
        }
    }

    if (startDate || endDate) {
        const field = ['createdAt', 'updatedAt', 'reminder'].includes(dateField) ? dateField : 'updatedAt';
        filter[field] = filter[field] || {};
        if (startDate) {
            filter[field].$gte = new Date(startDate);
        }
        if (endDate) {
            filter[field].$lte = new Date(endDate);
        }
    }

    const searchQuery = query || search;
    if (searchQuery && String(searchQuery).trim() !== '') {
        const trimmedQuery = String(searchQuery).trim();
        if (parseBoolean(useRegex)) {
            const regex = new RegExp(trimmedQuery.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&'), 'i');
            filter.$or = [
                { title: regex },
                { content: regex },
                { category: regex },
                { folder: regex },
                { subfolder: regex },
                { tags: regex }
            ];
        } else {
            filter.$text = { $search: trimmedQuery };
        }
    }

    return filter;
};

NoteSchema.statics.searchNotes = function (params = {}) {
    const {
        sortBy = 'updatedAt',
        sortOrder = 'desc',
        limit = 50,
        skip = 0
    } = params;

    const filter = buildFilter(params);
    const sort = {};

    if (filter.$text && (!sortBy || sortBy === 'score')) {
        sort.score = { $meta: 'textScore' };
    } else {
        const order = sortOrder === 'asc' || sortOrder === 1 || sortOrder === '1' ? 1 : -1;
        const validSortFields = ['updatedAt', 'createdAt', 'title', 'category', 'folder', 'subfolder', 'priority', 'color', 'isPinned', 'isFavorite', 'reminder', 'version'];
        const targetSortBy = validSortFields.includes(sortBy) ? sortBy : 'updatedAt';
        sort[targetSortBy] = order;
        if (targetSortBy !== 'updatedAt') {
            sort.updatedAt = -1;
        }
    }

    let mQuery = this.find(filter);

    if (filter.$text) {
        mQuery = mQuery.select({ score: { $meta: 'textScore' } });
    }

    return mQuery
        .sort(sort)
        .skip(Number(skip) || 0)
        .limit(Number(limit) || 50);
};

NoteSchema.statics.countSearchNotes = function (params = {}) {
    const filter = buildFilter(params);
    return this.countDocuments(filter);
};

NoteSchema.statics.getCategories = function (isArchived = false) {
    return this.aggregate([
        { $match: { isArchived: Boolean(isArchived), isTrash: false } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } }
    ]);
};

NoteSchema.statics.getFolders = function (isArchived = false) {
    return this.aggregate([
        { $match: { isArchived: Boolean(isArchived), isTrash: false } },
        { 
            $group: { 
                _id: { folder: '$folder', subfolder: '$subfolder' }, 
                count: { $sum: 1 } 
            } 
        },
        { 
            $project: { 
                _id: 0, 
                folder: '$_id.folder', 
                subfolder: '$_id.subfolder', 
                count: 1 
            } 
        },
        { $sort: { count: -1, folder: 1, subfolder: 1 } }
    ]);
};

NoteSchema.statics.getTags = function (isArchived = false) {
    return this.aggregate([
        { $match: { isArchived: Boolean(isArchived), isTrash: false } },
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } }
    ]);
};

NoteSchema.statics.getPriorities = function (isArchived = false) {
    return this.aggregate([
        { $match: { isArchived: Boolean(isArchived), isTrash: false } },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } }
    ]);
};

NoteSchema.statics.getColors = function (isArchived = false) {
    return this.aggregate([
        { $match: { isArchived: Boolean(isArchived), isTrash: false } },
        { $group: { _id: '$color', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } }
    ]);
};

NoteSchema.statics.getStats = function () {
    return this.aggregate([
        {
            $group: {
                _id: null,
                total: { $sum: 1 },
                active: { $sum: { $cond: [{ $and: [{ $eq: ['$isArchived', false] }, { $ne: ['$isTrash', true] }] }, 1, 0] } },
                archived: { $sum: { $cond: [{ $and: [{ $eq: ['$isArchived', true] }, { $ne: ['$isTrash', true] }] }, 1, 0] } },
                trashed: { $sum: { $cond: [{ $eq: ['$isTrash', true] }, 1, 0] } },
                pinned: { $sum: { $cond: [{ $and: [{ $eq: ['$isPinned', true] }, { $eq: ['$isArchived', false] }, { $ne: ['$isTrash', true] }] }, 1, 0] } },
                favorites: { $sum: { $cond: [{ $and: [{ $eq: ['$isFavorite', true] }, { $eq: ['$isArchived', false] }, { $ne: ['$isTrash', true] }] }, 1, 0] } },
                reminders: { $sum: { $cond: [{ $and: [{ $ne: ['$reminder', null] }, { $eq: ['$isArchived', false] }, { $ne: ['$isTrash', true] }] }, 1, 0] } }
            }
        }
    ]);
};

module.exports = mongoose.model('Note', NoteSchema);