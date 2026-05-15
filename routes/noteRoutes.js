const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { validateNote } = require('../middleware/validator');
const {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
  togglePin,
  toggleArchive,
  toggleFavorite,
  toggleTrash,
  restoreFromTrash,
  permanentDelete,
  emptyTrash,
  getStats,
} = require('../controllers/noteController');

router.use(protect);

router.get('/', getNotes);
router.get('/stats', getStats);
router.get('/:id', getNote);
router.post('/', validateNote, createNote);
router.put('/:id', updateNote);
router.delete('/:id', deleteNote);
router.patch('/pin/:id', togglePin);
router.patch('/archive/:id', toggleArchive);
router.patch('/favorite/:id', toggleFavorite);
router.patch('/trash/:id', toggleTrash);
router.patch('/restore/:id', restoreFromTrash);
router.delete('/permanent/:id', permanentDelete);
router.delete('/empty-trash', emptyTrash);

module.exports = router;
