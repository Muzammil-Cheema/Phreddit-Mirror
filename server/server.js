const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const session     = require('express-session');
const MongoStore  = require('connect-mongo');

const communityRoutes = require('./routes/communities');
const postRoutes      = require('./routes/posts');
const commentRoutes   = require('./routes/comments');
const linkFlairRoutes = require('./routes/linkflairs');
const authRoutes      = require('./routes/auth');

const app = express();
const port = 8000;

app.use(
  session({
    secret: 'a-super-secret-key',        // pick something unique
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: 'mongodb://127.0.0.1:27017/phreddit'
    }),
    cookie: {
      httpOnly: true,
      secure: false, // set to true if you ever serve over HTTPS
      maxAge: 1000 * 60 * 60 * 24 // 1 day
    }
  })
);

const authMw = require('./middleware/auth');
app.use(authMw);

app.use(
  cors({
    origin: 'http://localhost:3000',  // your React dev URL
    credentials: true,                // <— allow cookies/auth headers
  })
);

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