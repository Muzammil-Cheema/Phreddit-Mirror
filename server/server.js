const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
// const cookieSession = require('cookie-session');
const communityRoutes = require('./routes/communities');
const postRoutes      = require('./routes/posts');
const commentRoutes   = require('./routes/comments');
const linkFlairRoutes = require('./routes/linkflairs');
const authRoutes      = require('./routes/auth');
const app = express();
const port = 8000;

app.use(cors({
  origin:  'http://localhost:3000',  // exactly your frontend’s origin
  credentials: true                  // enable Set-Cookie and Access-Control-Allow-Credentials
}));
// app.use(cookieSession({
//   name: 'session',
//   keys: ['a-secret-key'],
//   maxAge: 24 * 60 * 60 * 1000,
//   // For localhost testing:
//   sameSite: 'none',   // allow sending cookie cross-site
//   secure:   false     // if true, cookies only over HTTPS — but on localhost you need false
// }));
const User = require('./models/user');
app.use(express.json());
app.use('/auth',      authRoutes);
app.use('/communities', communityRoutes);
app.use('/posts',       postRoutes);
app.use('/comments',    commentRoutes);
app.use('/linkflairs',  linkFlairRoutes);
app.get('/', (req, res) => res.send('Hello Phreddit (for the last time)!'));

mongoose.connect('mongodb://127.0.0.1:27017/phreddit',{useNewUrlParser:true,useUnifiedTopology:true})
  .then(() => {
    app.listen(port, () => console.log(`Server listening on http://localhost:${port}`));
  })
  .catch(err => {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  });