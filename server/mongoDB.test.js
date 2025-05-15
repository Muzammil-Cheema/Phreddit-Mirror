// server/mongoDB.test.js
const mongoose = require("mongoose");
const request  = require("supertest");
const app      = require("./server");        // your Express app
const Post     = require("./models/posts");
const Comment  = require("./models/comments");

beforeAll(async () => {
  await mongoose.connect("mongodb://127.0.0.1:27017/phreddit_test", {
    useNewUrlParser:    true,
    useUnifiedTopology: true
  });
});

afterAll(async () => {
  await mongoose.connection.db.dropDatabase();
  await mongoose.disconnect();
});

test("deleting a post removes it and all its comments", async () => {
  // 1) create a post with a nested comment thread
  const post    = await Post.create({ title: "T", content: "C", postedDate: new Date(), commentIDs: [], views:0, voteCount:0, createdBy: mongoose.Types.ObjectId() });
  const child   = await Comment.create({ content: "c1", commentedDate: new Date(), commentIDs: [], createdBy: mongoose.Types.ObjectId() });
  const parent  = await Comment.create({ content: "c2", commentedDate: new Date(), commentIDs: [child._id], createdBy: mongoose.Types.ObjectId() });
  post.commentIDs = [parent._id];
  await post.save();

  // 2) call your DELETE /posts/:id endpoint
  await request(app).delete(`/posts/${post._id}`).expect(200);

  // 3) now none of those docs should exist
  expect(await Post.findById(post._id)).toBeNull();
  expect(await Comment.findById(parent._id)).toBeNull();
  expect(await Comment.findById(child._id)).toBeNull();
});