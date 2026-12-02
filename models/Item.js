const mongoose = require('mongoose');

const CATEGORIES = ['Electronics', 'Books', 'ID Card', 'Keys', 'Bags', 'Clothing', 'Wallet', 'Other'];

const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: CATEGORIES },
    description: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    date: { type: Date, required: true },                       // date the item was lost / found
    type: { type: String, required: true, enum: ['lost', 'found'] },
    image: { type: String, default: '' },                       // optional image saved as base64 text
    status: { type: String, enum: ['open', 'claimed', 'returned'], default: 'open' },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Item', itemSchema);
