const Note = require('../models/Note');
const ErrorResponse = require('../utils/ErrorResponse');

exports.getNotes = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      category = '',
      archived = 'false',
      trashed = 'false',
      favorite = '',
      sortBy = 'updatedAt',
      sortOrder = 'desc',
    } = req.query;

    const query = { userId: req.user.id };

    if (archived === 'true') query.archived = true;
    else if (archived === 'false') query.archived = false;

    if (trashed === 'true') query.trashed = true;
    else if (trashed === 'false') query.trashed = false;

    if (favorite === 'true') query.favorite = true;

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const sortObj = {};
    sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const notes = await Note.find(query)
      .sort(sortObj)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Note.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        notes,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getNote = async (req, res, next) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    res.status(200).json({
      success: true,
      data: { note },
    });
  } catch (error) {
    next(error);
  }
};

exports.createNote = async (req, res, next) => {
  try {
    const {
      title,
      content,
      category,
      color,
      tags,
      pinned,
      archived,
      favorite,
      reminder,
    } = req.body;

    const note = await Note.create({
      title,
      content,
      category: category || 'General',
      color: color || '#ffffff',
      tags: tags || [],
      pinned: pinned || false,
      archived: archived || false,
      favorite: favorite || false,
      userId: req.user.id,
      reminder: reminder || null,
    });

    res.status(201).json({
      success: true,
      message: 'Note created successfully',
      data: { note },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateNote = async (req, res, next) => {
  try {
    let note = await Note.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    const allowedFields = [
      'title',
      'content',
      'category',
      'color',
      'tags',
      'pinned',
      'archived',
      'favorite',
      'trashed',
      'reminder',
    ];

    const updates = {};
    Object.keys(req.body).forEach((key) => {
      if (allowedFields.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    note = await Note.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Note updated successfully',
      data: { note },
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    await note.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.togglePin = async (req, res, next) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    note.pinned = !note.pinned;
    await note.save();

    res.status(200).json({
      success: true,
      message: note.pinned ? 'Note pinned' : 'Note unpinned',
      data: { note },
    });
  } catch (error) {
    next(error);
  }
};

exports.toggleArchive = async (req, res, next) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    note.archived = !note.archived;
    if (note.archived) {
      note.pinned = false;
    }
    await note.save();

    res.status(200).json({
      success: true,
      message: note.archived ? 'Note archived' : 'Note unarchived',
      data: { note },
    });
  } catch (error) {
    next(error);
  }
};

exports.toggleFavorite = async (req, res, next) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    note.favorite = !note.favorite;
    await note.save();

    res.status(200).json({
      success: true,
      message: note.favorite ? 'Note added to favorites' : 'Note removed from favorites',
      data: { note },
    });
  } catch (error) {
    next(error);
  }
};

exports.toggleTrash = async (req, res, next) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    note.trashed = !note.trashed;
    if (note.trashed) {
      note.pinned = false;
      note.archived = false;
      note.favorite = false;
    }
    await note.save();

    res.status(200).json({
      success: true,
      message: note.trashed ? 'Note moved to trash' : 'Note restored from trash',
      data: { note },
    });
  } catch (error) {
    next(error);
  }
};

exports.restoreFromTrash = async (req, res, next) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      userId: req.user.id,
      trashed: true,
    });

    if (!note) {
      return next(new ErrorResponse('Note not found in trash', 404));
    }

    note.trashed = false;
    await note.save();

    res.status(200).json({
      success: true,
      message: 'Note restored successfully',
      data: { note },
    });
  } catch (error) {
    next(error);
  }
};

exports.permanentDelete = async (req, res, next) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      userId: req.user.id,
      trashed: true,
    });

    if (!note) {
      return next(new ErrorResponse('Note not found in trash', 404));
    }

    await note.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Note permanently deleted',
    });
  } catch (error) {
    next(error);
  }
};

exports.emptyTrash = async (req, res, next) => {
  try {
    await Note.deleteMany({
      userId: req.user.id,
      trashed: true,
    });

    res.status(200).json({
      success: true,
      message: 'Trash emptied successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.getStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [total, active, archived, favorites, trashed, pinned] =
      await Promise.all([
        Note.countDocuments({ userId, trashed: false }),
        Note.countDocuments({ userId, archived: false, trashed: false }),
        Note.countDocuments({ userId, archived: true, trashed: false }),
        Note.countDocuments({ userId, favorite: true, trashed: false }),
        Note.countDocuments({ userId, trashed: true }),
        Note.countDocuments({ userId, pinned: true, trashed: false }),
      ]);

    const categoryStats = await Note.aggregate([
      { $match: { userId, trashed: false } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const recentNotes = await Note.find({ userId, trashed: false })
      .sort({ updatedAt: -1 })
      .limit(5)
      .select('title category updatedAt');

    res.status(200).json({
      success: true,
      data: {
        stats: {
          total,
          active,
          archived,
          favorites,
          trashed,
          pinned,
        },
        categories: categoryStats,
        recentNotes,
      },
    });
  } catch (error) {
    next(error);
  }
};
