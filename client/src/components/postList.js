import React from 'react';
import Post from './post.js';

const PostList = ({ posts, showCommunity}) => {
  if (!posts || posts.length === 0) {
    return <div>No posts available.</div>;
  }
  return (
    <div className="post-list">
      {posts.map(post => (
        <Post key={post._id} post={post} showCommunity={showCommunity}/>
      ))}
    </div>
  );
};

export default PostList;
