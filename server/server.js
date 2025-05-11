const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./routes/auth');
const app = express();
const port = 8000;

app.use(cors());
app.use(express.json());
app.use('/auth', authRoutes);

const postsRoutes = require('./routes/posts');
app.use('/posts', postsRoutes);

app.get('/', (req, res) => res.send('Hello Phreddit (for the last time)!'));

mongoose.connect('mongodb://127.0.0.1:27017/phreddit',{useNewUrlParser:true,useUnifiedTopology:true})
  .then(() => {
    app.listen(port, () => console.log(`Server listening on http://localhost:${port}`));
  })
  .catch(err => {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  });