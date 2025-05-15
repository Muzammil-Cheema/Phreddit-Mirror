/* server/init.js
** You must write a script that will create documents in your database according
** to the datamodel you have defined for the application.  Remember that you 
** must at least initialize an admin user account whose credentials are derived
** from command-line arguments passed to this script. But, you should also add
** some communities, posts, comments, and link-flairs to fill your application
** some initial content.  You can use the initializeDB.js script from PA03 as 
** inspiration, but you cannot just copy and paste it--you script has to do more
** to handle the addition of users to the data model.
*/

// server/init.js
const mongoose = require('mongoose');

const User = require('./models/user');
const Community  = require('./models/communities');
const Post = require('./models/posts');
const Comment = require('./models/comments');
const LinkFlair = require('./models/linkflairs');

const [ , , adminEmail, adminDisplay, adminPassword ] = process.argv;

if (!adminEmail || !adminDisplay || !adminPassword) {
  console.error('Usage: node init.js <email> <displayName> <password>');
  process.exit(1);
}

async function seed() {
  await mongoose.connect('mongodb://127.0.0.1:27017/phreddit', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log('Connected to MongoDB');

  // Drop everything so we start fresh
  await mongoose.connection.db.dropDatabase();
  console.log('Dropped existing database');

  // Create admin user
  const admin = await User.create({
    firstName:    'Admin',
    lastName:     'User',
    email:        adminEmail,
    displayName:  adminDisplay,
    passwordHash: adminPassword,
    isAdmin:      true,
    reputation:   1000,
  });
  console.log(`Created admin user (${admin.displayName})`);

  // Seed some link flairs
  const flairs = await LinkFlair.insertMany([
    { content: 'Discussion' },
    { content: 'Help' },
    { content: 'Announcement' },
  ]);
  console.log(`Inserted ${flairs.length} link flairs`);

  // Create a sample community
  const community = await Community.create({
    name:        'general',
    description: 'A place for general chit-chat and news.',
    members:     [admin.displayName],
    createdBy:   admin._id,
    postIDs:     [],           // we’ll fill this in next
  });
  console.log(`Created community "${community.name}"`);

  // Create one welcome post in that community
  const post = await Post.create({
    title:       'Welcome to Phreddit!',
    content:     'This is the first post. Feel free to comment below.',
    linkflairID: flairs[0]._id,  // “Discussion”
    commentIDs:  [],
    createdBy:   admin._id,
  });
  console.log(`Created post "${post.title}"`);

  // update community to reference that post
  community.postIDs.push(post._id);
  await community.save();

  // Create a pair of nested comments on that post
  const comment1 = await Comment.create({
    content:     'Great to see this up and running!',
    commentIDs:  [],
    createdBy:   admin._id,
  });
  const comment2 = await Comment.create({
    content:     'Absolutely, looking forward to chatting here.',
    commentIDs:  [],
    createdBy:   admin._id,
  });

  // nest comment2 under comment1
  comment1.commentIDs.push(comment2._id);
  await comment1.save();

  // attach comment1 to the post
  post.commentIDs.push(comment1._id);
  await post.save();

  console.log('Seeded 2 nested comments on the welcome post');

  console.log('Initialization complete!!!!!!');
  process.exit(0);
}

seed().catch(err => {
  console.error('Error during initialization:', err);
  process.exit(1);
});