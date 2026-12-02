const express = require('express');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect } = require('../middleware/auth');

const router = express.Router();

// checks the fields of the report form, returns an error message or null
function validateItem(body) {
  const required = ['title', 'category', 'description', 'location', 'date', 'type'];
  for (const field of required) {
    if (!body[field]) return `${field} is required`;
  }
  if (!['lost', 'found'].includes(body.type)) return 'type must be lost or found';
  if (isNaN(new Date(body.date))) return 'date is not valid';
  if (new Date(body.date) > new Date()) return 'date cannot be in the future';
  return null;
}

// GET /api/items?search=&category=&location=&type=&status=&sort=newest|oldest
router.get('/', async (req, res) => {
  const { search, category, location, type, status, sort } = req.query;
  const filter = {};

  if (search) {
    // escape special characters so the text is searched as normal text
    const safe = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(safe, 'i'); // 'i' = ignore upper/lower case
    filter.$or = [{ title: regex }, { description: regex }];
  }
  if (category) filter.category = category;
  if (location) filter.location = location;
  if (type) filter.type = type;
  if (status) filter.status = status;

  // Custom feature: sort by the date the item was lost/found (newest first by default)
  const order = sort === 'oldest' ? 1 : -1;

  const items = await Item.find(filter)
    .sort({ date: order, createdAt: order })
    .populate('postedBy', 'name');
  res.json(items);
});

// GET /api/items/mine  (protected) - items posted by the logged-in user
// (must be above /:id, otherwise "mine" would be treated as an id)
router.get('/mine', protect, async (req, res) => {
  const items = await Item.find({ postedBy: req.user.id }).sort({ createdAt: -1 });
  res.json(items);
});

// GET /api/items/:id
router.get('/:id', async (req, res) => {
  const item = await Item.findById(req.params.id).populate('postedBy', 'name email');
  if (!item) return res.status(404).json({ message: 'Item not found' });
  res.json(item);
});

// POST /api/items  (protected)
router.post('/', protect, async (req, res) => {
  const error = validateItem(req.body);
  if (error) return res.status(400).json({ message: error });

  const { title, category, description, location, date, type, image } = req.body;
  const item = await Item.create({
    title, category, description, location, date, type, image,
    postedBy: req.user.id,
  });
  res.status(201).json(item);
});

// PUT /api/items/:id  (protected, only owner or admin)
router.put('/:id', protect, async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Item not found' });

  if (item.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You can only edit your own items' });
  }

  // copy only the allowed fields from the request
  const allowed = ['title', 'category', 'description', 'location', 'date', 'type', 'image', 'status'];
  for (const field of allowed) {
    if (req.body[field] !== undefined) item[field] = req.body[field];
  }

  await item.save(); // save() also checks the schema rules (required, enum)
  res.json(item);
});

// DELETE /api/items/:id  (protected, only owner or admin)
router.delete('/:id', protect, async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Item not found' });

  if (item.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You can only delete your own items' });
  }

  await Claim.deleteMany({ item: item._id }); // remove its claims too
  await item.deleteOne();
  res.json({ message: 'Item deleted' });
});

module.exports = router;
