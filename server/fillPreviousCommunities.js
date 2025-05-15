const mongoose    = require('mongoose');
const Community   = require('./models/communities');  // adjust path as needed

// Usage:   node fillPreviousCommunities.js <fallbackUserId>

const [,, fallbackUserId] = process.argv;

if (!fallbackUserId) {
  console.error(' You must pass a fallbackUserId as the first argument:');
  console.error(' node fillCreatedBy.js <fallbackUserId>');
  process.exit(1);
}

async function main() {
  // connect
  await mongoose.connect(
    'mongodb://127.0.0.1:27017/phreddit',
    { useNewUrlParser: true, useUnifiedTopology: true }
  );
  console.log(' Connected to MongoDB');

  // update all communities that lack a createdBy field
  const res = await Community.updateMany(
    { createdBy: { $exists: false } },
    { $set: { createdBy: fallbackUserId } }
  );

  console.log(` Matched ${res.matchedCount} communities, modified ${res.modifiedCount} documents.`);

  await mongoose.disconnect();
  console.log(' Done, disconnected.');
}

main().catch(err => {
  console.error(' Error during script:', err);
  mongoose.disconnect();
  process.exit(2);
});
