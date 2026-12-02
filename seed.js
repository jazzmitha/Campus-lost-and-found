// Fills the database with sample users, 12 items and 2 claims.
// Run with:  npm run seed      (WARNING: deletes existing data first)
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Item = require('./models/Item');
const Claim = require('./models/Claim');

// returns a date "n" days before today
function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected, clearing old data...');

  await Claim.deleteMany();
  await Item.deleteMany();
  await User.deleteMany();

  const admin = await User.create({
    name: 'Admin',
    email: 'admin@campus.edu',
    password: await bcrypt.hash('admin123', 10),
    role: 'admin',
  });
  const ravi = await User.create({
    name: 'Ravi Kumar',
    email: 'ravi@campus.edu',
    password: await bcrypt.hash('ravi123', 10),
  });
  const priya = await User.create({
    name: 'Priya Sharma',
    email: 'priya@campus.edu',
    password: await bcrypt.hash('priya123', 10),
  });

  const items = await Item.insertMany([
    { title: 'Black HP Laptop Charger', category: 'Electronics', description: '65W charger with a small sticker on the brick.', location: 'Library', date: daysAgo(1), type: 'lost', postedBy: ravi._id },
    { title: 'Blue Water Bottle', category: 'Other', description: 'Milton steel bottle, blue colour, dent near the cap.', location: 'Sports Ground', date: daysAgo(2), type: 'found', postedBy: priya._id },
    { title: 'Student ID Card - CSE', category: 'ID Card', description: 'ID card of a 2nd year CSE student, found near the stairs.', location: 'Academic Block A', date: daysAgo(3), type: 'found', postedBy: admin._id },
    { title: 'Hostel Room Keys', category: 'Keys', description: 'Two keys on a red keychain with room number tag.', location: 'Hostel', date: daysAgo(4), type: 'lost', postedBy: priya._id },
    { title: 'Data Structures Textbook', category: 'Books', description: 'Data Structures using C by Reema Thareja, name written inside.', location: 'Academic Block B', date: daysAgo(5), type: 'lost', postedBy: ravi._id },
    { title: 'Grey Backpack', category: 'Bags', description: 'Wildcraft grey backpack with notebooks inside.', location: 'Cafeteria', date: daysAgo(6), type: 'found', postedBy: admin._id },
    { title: 'Brown Leather Wallet', category: 'Wallet', description: 'Brown wallet with some cash, no cards inside.', location: 'Parking Lot', date: daysAgo(7), type: 'found', postedBy: ravi._id },
    { title: 'Wireless Earbuds', category: 'Electronics', description: 'White boAt earbuds in a black case.', location: 'Auditorium', date: daysAgo(8), type: 'lost', postedBy: priya._id },
    { title: 'Navy Blue Hoodie', category: 'Clothing', description: 'Size M hoodie with university logo.', location: 'Sports Ground', date: daysAgo(10), type: 'found', postedBy: priya._id },
    { title: 'Scientific Calculator', category: 'Electronics', description: 'Casio fx-991ES, initials R.K. scratched on the back.', location: 'Academic Block A', date: daysAgo(12), type: 'lost', postedBy: ravi._id },
    { title: 'Spectacles in Black Case', category: 'Other', description: 'Black frame glasses in a hard case.', location: 'Library', date: daysAgo(14), type: 'found', postedBy: admin._id, status: 'returned' },
    { title: 'Bike Key with Tag', category: 'Keys', description: 'Honda bike key with a yellow tag.', location: 'Parking Lot', date: daysAgo(15), type: 'found', postedBy: admin._id },
  ]);

  // two sample claims
  await Claim.create({ item: items[1]._id, claimant: ravi._id, message: 'It is mine, it has a dent near the cap and my name on the bottom.' });
  await Claim.create({ item: items[6]._id, claimant: priya._id, message: 'I lost a brown wallet near the parking lot last week.' });

  console.log(`Seeded ${items.length} items, 3 users and 2 claims.`);
  console.log('Logins: admin@campus.edu / admin123,  ravi@campus.edu / ravi123,  priya@campus.edu / priya123');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
