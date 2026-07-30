const Note = require('../models/note.model.js');

// Helper to escape special regex characters
const escapeRegex = (string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// Helper to normalize tags input into an array of strings
const parseTags = (tagsInput) => {
    if (Array.isArray(tagsInput)) {
        return tagsInput.map(t => String(t).trim()).filter(Boolean);
    }
    if (typeof tagsInput === 'string' && tagsInput.trim()) {
        return tagsInput.split(',').map(t => t.trim()).filter(Boolean);
    }
    return [];
};

// Helper to parse boolean filter query params
const parseBoolean = (val) => {
    if (val === undefined || val === null) return undefined;
    if (typeof val === 'boolean') return val;
    if (typeof val === 'string') {
        const lower = val.trim().toLowerCase();
        if (lower === 'true' || lower === '1') return true;
        if (lower === 'false' || lower === '0') return false;
    }
    if (typeof val === 'number') {
        if (val === 1) return true;
        if (val === 0) return false;
    }
    return undefined;
};

// Create and Save a new Note
exports.create = (req, res) => {
    // Validate request
    if(!req.body.content) {
        return res.status(400).send({
            message: "Note content can not be empty"
        });
    }

    // Create a Note
    const note = new Note({
        title: req.body.title || "Untitled Note", 
        content: req.body.content,
        category: req.body.category || "General",
        tags: parseTags(req.body.tags),
        isPinned: req.body.isPinned !== undefined ? req.body.isPinned : (req.body.pinned || false),
        isArchived: req.body.isArchived !== undefined ? req.body.isArchived : (req.body.archived || false)
    });

    // Save Note in the database
    note.save()
    .then(data => {
        res.send(data);
    }).catch(err => {
        res.status(500).send({
            message: err.message || "Some error occurred while creating the Note."
        });
    });
};

// Retrieve and return all notes from the database.
// Supports search by query string (title/content/category/tags) and filtering by category, tag, pinned/archived status, date range, and sorting/pagination.
exports.findAll = (req, res) => {
    const { 
        search, q, 
        category, categories, 
        tag, tags, tagMode, matchMode,
        sortBy, order, 
        limit, page, offset, 
        pinned, isPinned, 
        archived, isArchived, 
        startDate, endDate 
    } = req.query;

    const condition = {};

    // Search keyword across title, content, category, and tags
    const keyword = search || q;
    if (keyword && typeof keyword === 'string' && keyword.trim()) {
        const safeKeyword = escapeRegex(keyword.trim());
        const searchRegex = new RegExp(safeKeyword, 'i');
        condition.$or = [
            { title: searchRegex },
            { content: searchRegex },
            { category: searchRegex },
            { tags: searchRegex }
        ];
    }

    // Category filtering
    const categoryParam = category || categories;
    if (categoryParam) {
        if (Array.isArray(categoryParam)) {
            condition.category = { $in: categoryParam.map(c => new RegExp(`^${escapeRegex(String(c).trim())}$`, 'i')) };
        } else if (typeof categoryParam === 'string' && categoryParam.includes(',')) {
            const catList = categoryParam.split(',').map(c => c.trim()).filter(Boolean);
            condition.category = { $in: catList.map(c => new RegExp(`^${escapeRegex(c)}$`, 'i')) };
        } else if (typeof categoryParam === 'string') {
            condition.category = { $regex: `^${escapeRegex(categoryParam.trim())}$`, $options: 'i' };
        }
    }

    // Tag filtering
    const tagParam = tag || tags;
    const mode = tagMode || matchMode;
    if (tagParam) {
        let tagList = [];
        if (Array.isArray(tagParam)) {
            tagList = tagParam.map(t => String(t).trim()).filter(Boolean);
        } else if (typeof tagParam === 'string') {
            tagList = tagParam.split(',').map(t => t.trim()).filter(Boolean);
        }
        if (tagList.length > 0) {
            const regexList = tagList.map(t => new RegExp(`^${escapeRegex(t)}$`, 'i'));
            if (mode && (mode.toLowerCase() === 'all' || mode.toLowerCase() === 'and')) {
                condition.tags = { $all: regexList };
            } else {
                condition.tags = { $in: regexList };
            }
        }
    }

    // Filter by pinned status
    const pinVal = parseBoolean(isPinned !== undefined ? isPinned : pinned);
    if (pinVal !== undefined) {
        condition.isPinned = pinVal;
    }

    // Filter by archived status
    const archiveVal = parseBoolean(isArchived !== undefined ? isArchived : archived);
    if (archiveVal !== undefined) {
        condition.isArchived = archiveVal;
    }

    // Filter by date range
    if (startDate || endDate) {
        const dateCondition = {};
        if (startDate) {
            const start = new Date(startDate);
            if (!isNaN(start.getTime())) {
                dateCondition.$gte = start;
            }
        }
        if (endDate) {
            const end = new Date(endDate);
            if (!isNaN(end.getTime())) {
                dateCondition.$lte = end;
            }
        }
        if (Object.keys(dateCondition).length > 0) {
            condition.createdAt = dateCondition;
        }
    }

    // Sorting options
    let sortOptions = {};
    if (sortBy) {
        const sortOrder = (order && (order.toLowerCase() === 'desc' || order === '-1')) ? -1 : 1;
        sortOptions[sortBy] = sortOrder;
    } else {
        sortOptions = { isPinned: -1, updatedAt: -1, createdAt: -1 };
    }

    let query = Note.find(condition).sort(sortOptions);

    // Optional pagination
    const parsedLimit = parseInt(limit, 10);
    const parsedPage = parseInt(page, 10);
    const parsedOffset = parseInt(offset, 10);

    if (!isNaN(parsedLimit) && parsedLimit > 0) {
        let skip = 0;
        if (!isNaN(parsedOffset) && parsedOffset >= 0) {
            skip = parsedOffset;
        } else if (!isNaN(parsedPage) && parsedPage > 0) {
            skip = (parsedPage - 1) * parsedLimit;
        }
        query = query.skip(skip).limit(parsedLimit);
    }

    query
    .then(notes => {
        res.send(notes);
    }).catch(err => {
        res.status(500).send({
            message: err.message || "Some error occurred while retrieving notes."
        });
    });
};

// Find a single note with a noteId
exports.findOne = (req, res) => {
    Note.findById(req.params.noteId)
    .then(note => {
        if(!note) {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });            
        }
        res.send(note);
    }).catch(err => {
        if(err.kind === 'ObjectId') {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });                
        }
        return res.status(500).send({
            message: "Error retrieving note with id " + req.params.noteId
        });
    });
};

// Update a note identified by the noteId in the request
exports.update = (req, res) => {
    // Validate Request
    if(!req.body.content) {
        return res.status(400).send({
            message: "Note content can not be empty"
        });
    }

    const updateFields = {
        title: req.body.title || "Untitled Note",
        content: req.body.content
    };

    if (req.body.category !== undefined) {
        updateFields.category = req.body.category;
    }

    if (req.body.tags !== undefined) {
        updateFields.tags = parseTags(req.body.tags);
    }

    const pinVal = req.body.isPinned !== undefined ? req.body.isPinned : req.body.pinned;
    if (pinVal !== undefined) {
        updateFields.isPinned = pinVal;
    }

    const archiveVal = req.body.isArchived !== undefined ? req.body.isArchived : req.body.archived;
    if (archiveVal !== undefined) {
        updateFields.isArchived = archiveVal;
    }

    // Find note and update it with the request body
    Note.findByIdAndUpdate(req.params.noteId, updateFields, {new: true})
    .then(note => {
        if(!note) {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });
        }
        res.send(note);
    }).catch(err => {
        if(err.kind === 'ObjectId') {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });                
        }
        return res.status(500).send({
            message: "Error updating note with id " + req.params.noteId
        });
    });
};

// Delete a note with the specified noteId in the request
exports.delete = (req, res) => {
    Note.findByIdAndRemove(req.params.noteId)
    .then(note => {
        if(!note) {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });
        }
        res.send({message: "Note deleted successfully!"});
    }).catch(err => {
        if(err.kind === 'ObjectId' || err.name === 'NotFound') {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });                
        }
        return res.status(500).send({
            message: "Could not delete note with id " + req.params.noteId
        });
    });
};

// Retrieve all distinct categories
exports.getCategories = (req, res) => {
    const condition = {};
    const archiveVal = parseBoolean(req.query.isArchived !== undefined ? req.query.isArchived : req.query.archived);
    if (archiveVal !== undefined) {
        condition.isArchived = archiveVal;
    }

    Note.distinct('category', condition)
    .then(categories => {
        const filtered = categories.filter(Boolean).sort((a, b) => String(a).localeCompare(String(b)));
        res.send(filtered);
    }).catch(err => {
        res.status(500).send({
            message: err.message || "Some error occurred while retrieving categories."
        });
    });
};

// Retrieve all distinct tags
exports.getTags = (req, res) => {
    const condition = {};
    const archiveVal = parseBoolean(req.query.isArchived !== undefined ? req.query.isArchived : req.query.archived);
    if (archiveVal !== undefined) {
        condition.isArchived = archiveVal;
    }

    Note.distinct('tags', condition)
    .then(tags => {
        const filtered = tags.filter(Boolean).sort((a, b) => String(a).localeCompare(String(b)));
        res.send(filtered);
    }).catch(err => {
        res.status(500).send({
            message: err.message || "Some error occurred while retrieving tags."
        });
    });
};

// Toggle pin status of a note
exports.togglePin = (req, res) => {
    Note.findById(req.params.noteId)
    .then(note => {
        if (!note) {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });
        }
        note.isPinned = !note.isPinned;
        return note.save();
    })
    .then(updatedNote => {
        if (updatedNote) res.send(updatedNote);
    })
    .catch(err => {
        if (err.kind === 'ObjectId') {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });
        }
        return res.status(500).send({
            message: "Error toggling pin status for note with id " + req.params.noteId
        });
    });
};

// Toggle archive status of a note
exports.toggleArchive = (req, res) => {
    Note.findById(req.params.noteId)
    .then(note => {
        if (!note) {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });
        }
        note.isArchived = !note.isArchived;
        return note.save();
    })
    .then(updatedNote => {
        if (updatedNote) res.send(updatedNote);
    })
    .catch(err => {
        if (err.kind === 'ObjectId') {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });
        }
        return res.status(500).send({
            message: "Error toggling archive status for note with id " + req.params.noteId
        });
    });
};

// Retrieve statistics/summary of notes
exports.getStats = (req, res) => {
    Promise.all([
        Note.countDocuments({}),
        Note.countDocuments({ isPinned: true }),
        Note.countDocuments({ isArchived: true }),
        Note.distinct('category'),
        Note.distinct('tags')
    ])
    .then(([total, pinned, archived, categories, tags]) => {
        res.send({
            totalNotes: total,
            pinnedNotes: pinned,
            archivedNotes: archived,
            totalCategories: categories.filter(Boolean).length,
            totalTags: tags.filter(Boolean).length
        });
    })
    .catch(err => {
        res.status(500).send({
            message: err.message || "Some error occurred while retrieving statistics."
        });
    });
};