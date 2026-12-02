const express = require('express');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// every route in this file needs a logged-in admin
router.use(protect, adminOnly);

// GET /api/admin/stats - numbers for the admin dashboard
router.get('/stats', async (req, res) => {
  const stats = {
    users: await User.countDocuments(),
    totalItems: await Item.countDocuments(),
    lost: await Item.countDocuments({ type: 'lost' }),
    found: await Item.countDocuments({ type: 'found' }),
    open: await Item.countDocuments({ status: 'open' }),
    claimed: await Item.countDocuments({ status: 'claimed' }),
    returned: await Item.countDocuments({ status: 'returned' }),
    pendingClaims: await Claim.countDocuments({ status: 'pending' }),
    approvedClaims: await Claim.countDocuments({ status: 'approved' }),
    rejectedClaims: await Claim.countDocuments({ status: 'rejected' }),
  };
  res.json(stats);
});

// GET /api/admin/claims - every claim in the system
router.get('/claims', async (req, res) => {
  const claims = await Claim.find()
    .populate('item', 'title')
    .populate('claimant', 'name email')
    .sort({ createdAt: -1 });
  res.json(claims);
});

module.exports = router;
