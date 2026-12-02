const express = require('express');
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { protect } = require('../middleware/auth');

const router = express.Router();

// POST /api/claims  (protected)   body: { itemId, message }
router.post('/', protect, async (req, res) => {
  const { itemId, message } = req.body;
  if (!itemId || !message) {
    return res.status(400).json({ message: 'itemId and message are required' });
  }

  const item = await Item.findById(itemId);
  if (!item) return res.status(404).json({ message: 'Item not found' });
  if (item.postedBy.toString() === req.user.id) {
    return res.status(400).json({ message: 'You cannot claim your own item' });
  }
  if (item.status !== 'open') {
    return res.status(400).json({ message: 'This item is no longer open for claims' });
  }

  const already = await Claim.findOne({ item: itemId, claimant: req.user.id, status: 'pending' });
  if (already) return res.status(400).json({ message: 'You already have a pending claim on this item' });

  const claim = await Claim.create({ item: itemId, claimant: req.user.id, message });
  res.status(201).json(claim);
});

// GET /api/claims/mine  - claims I have submitted
router.get('/mine', protect, async (req, res) => {
  const claims = await Claim.find({ claimant: req.user.id })
    .populate('item', 'title type status')
    .sort({ createdAt: -1 });
  res.json(claims);
});

// GET /api/claims/received  - claims other people made on my items
router.get('/received', protect, async (req, res) => {
  const myItems = await Item.find({ postedBy: req.user.id });
  const ids = myItems.map((i) => i._id);

  const claims = await Claim.find({ item: { $in: ids } })
    .populate('item', 'title type status')
    .populate('claimant', 'name email')
    .sort({ createdAt: -1 });
  res.json(claims);
});

// PUT /api/claims/:id   body: { status: 'approved' | 'rejected' }
// only the owner of the item or an admin can review a claim
router.put('/:id', protect, async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'status must be approved or rejected' });
  }

  const claim = await Claim.findById(req.params.id).populate('item');
  if (!claim) return res.status(404).json({ message: 'Claim not found' });

  const isOwner = claim.item.postedBy.toString() === req.user.id;
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not allowed to review this claim' });
  }

  claim.status = status;
  await claim.save();

  // when a claim is approved, mark the item as claimed
  if (status === 'approved') {
    await Item.findByIdAndUpdate(claim.item._id, { status: 'claimed' });
  }

  res.json(claim);
});

module.exports = router;
