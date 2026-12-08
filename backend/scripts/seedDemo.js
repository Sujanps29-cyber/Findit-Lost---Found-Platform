require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const Notification = require('../models/Notification');
const { generateReferenceId } = require('../utils/idGenerator');

/**
 * Optional demo dataset seeder for academic demonstration & evaluation.
 * Safe to run multiple times without creating duplicate demo users/items.
 */
const seedDemo = async () => {
  await connectDB(process.env.MONGO_URI);

  const existingItems = await Item.countDocuments();
  if (existingItems > 0) {
    console.log(`Database already has ${existingItems} item(s). Skipping demo seed.`);
    process.exit(0);
  }

  const demoPasswordHash = await bcrypt.hash('FindItDemo@2026', 12);

  const [maya, arjun] = await Promise.all([
    User.findOneAndUpdate(
      { email: 'maya.patel@demo.findit.local' },
      {
        $setOnInsert: {
          name: 'Maya Patel',
          email: 'maya.patel@demo.findit.local',
          phone: '+15550192831',
          passwordHash: demoPasswordHash,
          role: 'user',
          accountStatus: 'active',
        },
      },
      { upsert: true, new: true }
    ),
    User.findOneAndUpdate(
      { email: 'arjun.verma@demo.findit.local' },
      {
        $setOnInsert: {
          name: 'Arjun Verma',
          email: 'arjun.verma@demo.findit.local',
          phone: '+15550194420',
          passwordHash: demoPasswordHash,
          role: 'user',
          accountStatus: 'active',
        },
      },
      { upsert: true, new: true }
    ),
  ]);

  const sampleItems = [
    {
      itemId: generateReferenceId('LST'),
      title: 'Apple MacBook Pro 14" (Space Black)',
      description:
        'Left inside a matte slate sleeve after the late afternoon Systems Design seminar. Contains coursework folders and a small sticker on the bottom shell.',
      category: 'Electronics',
      reportType: 'LOST',
      image: { url: '/demo-items/macbook-pro.jpg', publicId: '' },
      location: 'Engineering Block B, Lecture Hall 204',
      eventDate: new Date(Date.now() - 2 * 86400000),
      approximateTime: '17:30',
      identifyingDetails: 'Has a small matte triangle sticker near the USB-C port and serial ending 94K2.',
      contactPreferences: 'In-platform secure messaging',
      status: 'Active',
      reportedBy: maya._id,
    },
    {
      itemId: generateReferenceId('FND'),
      title: 'Sony WH-1000XM5 Wireless Headphones',
      description:
        'Found inside a charcoal hard-shell carrying case on the third-floor quiet study desk near the window.',
      category: 'Electronics',
      reportType: 'FOUND',
      image: { url: '/demo-items/sony-headphones.jpg', publicId: '' },
      location: 'Central Library, 3rd Floor Quiet Zone',
      eventDate: new Date(Date.now() - 1 * 86400000),
      approximateTime: '14:15',
      identifyingDetails: 'Custom braided silver audio cable tucked inside inner mesh pocket.',
      custodyStatus: 'Campus Security / Lost & Found Desk',
      status: 'Active',
      reportedBy: arjun._id,
    },
    {
      itemId: generateReferenceId('FND'),
      title: 'Brown Leather Bi-Fold Wallet',
      description:
        'Picked up near the north courtyard bike rack. Turned in promptly for safekeeping; contains university ID and transit card.',
      category: 'Bags and Wallets',
      reportType: 'FOUND',
      image: { url: '/demo-items/leather-wallet.jpg', publicId: '' },
      location: 'North Courtyard Bike Stand',
      eventDate: new Date(Date.now() - 3 * 86400000),
      approximateTime: '09:40',
      identifyingDetails: 'Embossed initials M.P. inside left card slot; blue metro pass inside.',
      custodyStatus: 'Campus Security / Lost & Found Desk',
      status: 'Under Claim',
      reportedBy: arjun._id,
    },
    {
      itemId: generateReferenceId('LST'),
      title: 'Keychain with Brass Tag & Car Fob',
      description:
        'Dropped along the walkway between the cafeteria and main parking structure. Includes two silver apartment keys and a black fob.',
      category: 'Keys',
      reportType: 'LOST',
      image: { url: '/demo-items/keychain-fob.jpg', publicId: '' },
      location: 'Main Cafeteria Walkway',
      eventDate: new Date(Date.now() - 4 * 86400000),
      approximateTime: '12:50',
      identifyingDetails: 'Engraved brass tag reading "Apt 4B" and worn blue carabiner.',
      contactPreferences: 'In-platform secure messaging',
      status: 'Active',
      reportedBy: maya._id,
    },
    {
      itemId: generateReferenceId('FND'),
      title: 'Matte Graphite Smart Watch',
      description:
        'Found on the bench outside the indoor athletic complex locker room after evening intramural matches.',
      category: 'Accessories',
      reportType: 'FOUND',
      image: { url: '/demo-items/smart-watch.jpg', publicId: '' },
      location: 'Athletic Complex West Entrance',
      eventDate: new Date(Date.now() - 6 * 86400000),
      approximateTime: '19:20',
      identifyingDetails: 'Custom dark navy fluoroelastomer strap with minor scuff on top bezel.',
      custodyStatus: 'With Finder',
      status: 'Recovered',
      recoveredAt: new Date(Date.now() - 2 * 86400000),
      reportedBy: arjun._id,
    },
    {
      itemId: generateReferenceId('LST'),
      title: 'Hardcover Algorithms Textbook & Field Notes',
      description:
        'Misplaced during morning lab transition. Includes handwritten bookmark tabs in chapters 4 and 7.',
      category: 'Books and Stationery',
      reportType: 'LOST',
      image: { url: '/demo-items/algorithms-textbook.jpg', publicId: '' },
      location: 'Computer Science Lab 3',
      eventDate: new Date(Date.now() - 5 * 86400000),
      approximateTime: '11:05',
      identifyingDetails: 'Name written lightly on inner flyleaf and sticky notes in chapter 7.',
      contactPreferences: 'In-platform secure messaging',
      status: 'Active',
      reportedBy: maya._id,
    },
  ];

  const createdItems = await Item.insertMany(sampleItems);
  const walletItem = createdItems.find((i) => i.title.includes('Wallet'));

  if (walletItem) {
    const claim = await Claim.create({
      claimId: generateReferenceId('CLM'),
      item: walletItem._id,
      claimant: maya._id,
      explanation: 'I parked my bicycle at the North Courtyard stand at 9:15 AM and realized my wallet slipped out of my jacket pocket.',
      verificationDetails: 'Embossed initials M.P. on the inside flap and includes a blue metro pass plus student ID.',
      additionalInfo: 'Can present matching government photo ID at the security desk.',
      status: 'Under Review',
      reviewedBy: arjun._id,
      reviewNotes: 'Details match closely; coordinating handover verification.',
      reviewedAt: new Date(),
    });

    await Notification.create({
      recipient: arjun._id,
      title: 'New Ownership Claim Received',
      message: `Maya Patel submitted a claim (${claim.claimId}) for "${walletItem.title}".`,
      type: 'NEW_CLAIM',
      relatedItem: walletItem._id,
      relatedClaim: claim._id,
    });

    await Notification.create({
      recipient: maya._id,
      title: 'Claim Under Review',
      message: `Your claim (${claim.claimId}) for "${walletItem.title}" is currently under review.`,
      type: 'CLAIM_UNDER_REVIEW',
      relatedItem: walletItem._id,
      relatedClaim: claim._id,
    });
  }

  console.log('Demo dataset seeded successfully.');
  process.exit(0);
};

seedDemo().catch((err) => {
  console.error('Demo seed failed:', err);
  process.exit(1);
});
