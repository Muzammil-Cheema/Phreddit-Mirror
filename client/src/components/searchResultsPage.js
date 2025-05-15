import '../stylesheets/home.css';     //temp css. change if needed

import React, { useEffect, useMemo } from 'react';
import { useDataContext } from './dataContext';
import { useUserContext }    from './userContext';
import { useSorting } from './sortingPosts';

import SortingButtons from './sortingPosts';
import PostList from './postList';

const SearchResultsPage = ({ searchQuery }) => {
  const { data } = useDataContext();
  const { posts, comments, communities } = data;
  const { user }      = useUserContext();
  const { sortNewest } = useSorting();

  useEffect(() => {
    if (searchQuery.trim()) {
      sortNewest();
    }
  }, [searchQuery]);

  const searchResults = useMemo(() => {
    const searchTerms = searchQuery.split(' ').filter(term => term.trim() !== '');
    if (searchTerms.length === 0) return [];
    return posts.filter(post => {
      const searchableText = (post.title + ' ' + post.content).toLowerCase();
      const matchesPost = searchTerms.some(term => searchableText.includes(term.toLowerCase()));

      const postComments = comments.filter(comment =>
        post.commentIDs.includes(comment.commentID)
      );
      const commentsText = postComments.map(comment => comment.content).join(' ').toLowerCase();
      const matchesComments = searchTerms.some(term => commentsText.includes(term.toLowerCase()));

      return matchesPost || matchesComments;
    });
  },[searchQuery, posts, comments]);

  const isGuest = user?.guest === true;
  let mineResults = searchResults, otherResults = [];
  if (!isGuest) {
    const myComms = communities.filter(c =>
      c.members.includes(user.displayName)
    );
    const myPostIDs = new Set(
      myComms.flatMap(c => c.postIDs.map(id => id.toString()))
    );
    mineResults  = searchResults.filter(p => myPostIDs.has(p._id.toString()));
    otherResults = searchResults.filter(p => !myPostIDs.has(p._id.toString()));
  }

  return (
    <div className="home-page">
      <div className="home-page-header">
        {searchResults.length > 0 ? (
          <h2 className="all-posts">Results for: “{searchQuery}”</h2>
        ) : (
          <h2 className="all-posts">No results for: “{searchQuery}”</h2>
        )}
        <div className="x-posts">{searchResults.length} posts</div>
        <SortingButtons />
      </div>
      <hr className="separator" />

      <div className="posts-container">
        {isGuest ? (
          <PostList posts={searchResults} showCommunity={true}/>
        ) : (
          <>
            {/* first your communities’ posts */}
            {mineResults.length > 0 && <PostList posts={mineResults} showCommunity={true}/>}

            {/* separator if there’s anything in both lists */}
            {mineResults.length > 0 && otherResults.length > 0 && (
              <hr className="post-divider" />
            )}

            {/* then everyone else’s */}
            {otherResults.length > 0 && <PostList posts={otherResults} showCommunity={true}/>}

            {mineResults.length === 0 && otherResults.length === 0 && <>No Posts Available</>}
          </>
        )}
      </div>
    </div>
  );
}
export default SearchResultsPage;