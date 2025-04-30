import '../stylesheets/home.css';     //temp css. change if needed

import React, { useEffect, useMemo } from 'react';
import { useDataContext } from './dataContext';
import { useSorting } from './sortingPosts';

import SortingButtons from './sortingPosts';
import PostList from './postList';

const SearchResultsPage = ({ searchQuery }) => {
  const { data } = useDataContext();
  const { posts, comments } = data;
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

  return (
    <div className="home-page">
      <div className="home-page-header">
        {searchResults.length > 0 ? (
          <h2 className='all-posts'>Results for: "{searchQuery}"</h2>
        ) : (
          <h2 className='all-posts'>No results found for: "{searchQuery}"</h2>
        )}
        <div className="x-posts">{searchResults.length} posts</div>
        <SortingButtons />
      </div>
      <hr className="separator" />
      <PostList posts={searchResults} showCommunity={true}/>
    </div>
  );
};
export default SearchResultsPage;