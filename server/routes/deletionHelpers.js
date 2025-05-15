const Community = require('../models/communities');
const Post      = require('../models/posts');
const Comment   = require('../models/comments');


//Recursively delete a comment and all of its replies
async function deleteCommentAndReplies(commentId) {
  const comment = await Comment.findById(commentId);
  if (!comment) return;
  // First delete each reply
  for (let replyId of comment.commentIDs) {
    await deleteCommentAndReplies(replyId);
  }
  // Then delete this comment
  await Comment.findByIdAndDelete(commentId);
}


//Recursively delete a post and all of its comments (and their replies)
async function deletePostAndComments(postId) {
  const post = await Post.findById(postId);
  if (!post) return;
  // Delete all top‐level comments
  for (let commentId of post.commentIDs) {
    await deleteCommentAndReplies(commentId);
  }
  // Finally delete the post itself
  await Post.findByIdAndDelete(postId);
}


//Recursively delete a community, all its posts, and all comments under those posts
async function deleteCommunityCascade(commId) {
  const comm = await Community.findById(commId);
  if (!comm) return;
  // Delete each post + its comments
  for (let postId of comm.postIDs) {
    await deletePostAndComments(postId);
  }
  // Then delete the community
  await Community.findByIdAndDelete(commId);
}

module.exports = {
    deleteCommentAndReplies,
    deletePostAndComments,
    deleteCommunityCascade
  };