// src/components/home.js
import '../stylesheets/home.css';
import Post           from './post.js';
import SortingButtons from './sortingPosts.js';
import { useDataContext } from './dataContext.js';
import { useSorting }     from './sortingPosts.js'; 
import { useUserContext } from './userContext.js';
import { useEffect, useRef } from 'react';

export default function HomePage() {
  const { data }      = useDataContext();
  const { sortNewest }= useSorting();
  const { user }      = useUserContext();
  const postsInitiallySorted = useRef(false);

  // 1) initial sort by newest
  useEffect(() => {
    if (!postsInitiallySorted.current && data.posts.length > 0) {
      sortNewest();
      postsInitiallySorted.current = true;
    }
  }, [data.posts]);

  // 2) not-yet-chosen (shouldn’t happen)  
  if (!user) return null;

  // 3) extract guest vs registered
  const isGuest = user.guest === true;

  // 4) for registered users, partition into mine vs others
  let minePosts = [], otherPosts = [];
  if (!isGuest) {
    const mineComms = data.communities.filter(c =>
      c.members.includes(user.displayName)
    );
    const myPostIDs = new Set(
      mineComms.flatMap(c => c.postIDs.map(id => id.toString()))
    );
    minePosts  = data.posts.filter(p => myPostIDs.has(p._id.toString()));
    otherPosts = data.posts.filter(p => !myPostIDs.has(p._id.toString()));
  }

  return (
    <div className='home-page'>
      <HomePageHeader postCount={data.posts.length} />

      {/* Guest: show all posts in one list */}
      {isGuest && data.posts.map(post => (
        <Post key={post._id} post={post} showCommunity={true} />
      ))}

      {/* Registered: mine first, divider, then others */}
      {!isGuest && (
        <>
          {minePosts.map(post => (
            <Post key={post._id} post={post} showCommunity={true} />
          ))}
          {minePosts.length > 0 && <hr className='home-divider' />}
          {otherPosts.map(post => (
            <Post key={post._id} post={post} showCommunity={true} />
          ))}
        </>
      )}
    </div>
  );
}

const HomePageHeader = ({ postCount }) => (
  <div className='home-page-header'>
    <h1 className="all-posts">All Posts</h1>
    <SortingButtons />
    <p className="x-posts">{postCount} Posts</p>
  </div>
);
