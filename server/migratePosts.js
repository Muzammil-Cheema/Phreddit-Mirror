#!/usr/bin/env node

/**
 * Usage:
 *   node migratePosts.js <mongoUri> <fallbackUserId>
 *
 * e.g.
 *   node migratePosts.js mongodb://127.0.0.1:27017/phreddit 60c9bdf5f1a4e12d4c8a7f3e
 */

const mongoose = require('mongoose');
const Post     = require('./models/posts'); // adjust path if your models live elsewhere
const User     = require('./models/user');

const [,, mongoUri, fallbackUserId] = process.argv;

if (!mongoUri || !fallbackUserId) {
  console.error('ERROR: You must pass:');
  console.error('  1) the MongoDB URI');
  console.error('  2) a fallback User _id');
  console.error('Example: node migratePostsCreatedBy.js mongodb://127.0.0.1:27017/phreddit 60c9bdf5f1a4e12d4c8a7f3e');
  process.exit(1);
}

async function main() {
  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log('Connected to MongoDB.');

  const posts = await Post.find().lean();
  console.log(`Found ${posts.length} posts. Migrating...`);

  let updatedCount = 0;

  for (const p of posts) {
    // Try to find a User whose displayName matches the old postedBy
    const userDoc = await User.findOne({ displayName: p.postedBy }).select('_id');
    const newCreatedBy = userDoc ? userDoc._id : fallbackUserId;

    const res = await Post.updateOne(
      { _id: p._id },
      {
        $set:   { createdBy: newCreatedBy },
        $unset: { postedBy: "" }
      }
    );

    if (res.matchedCount > 0 && res.modifiedCount > 0) {
      updatedCount++;
      console.log(`✔  Post ${p._id}: set createdBy → ${newCreatedBy}`);
    } else {
      console.log(`⚠  Post ${p._id}: no change`);
    }
  }

  console.log(`\nDone! Updated ${updatedCount}/${posts.length} posts.`);
  await mongoose.disconnect();
  console.log('Disconnected.');
}

main().catch(err => {
  console.error('Migration error:', err);
  mongoose.disconnect().finally(() => process.exit(1));
});
