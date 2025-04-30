// src/components/CommunityPage.js
import '../stylesheets/home.css';

import PostList from './postList.js';
import SortingButtons from './sortingPosts.js';
import TimeStamp from './timestamp.js';
import { useEffect, useMemo } from 'react';
import { useDataContext } from './dataContext.js';
import { useSorting } from './sortingPosts.js';
import { parseMarkdownLinks } from '../utils/markdownUtils.js';  // Import the parser

export default function CommunityPage({ community }) {
  const { data } = useDataContext();  
  const { sortNewest } = useSorting();
  console.log("Current Posts ordering: ", data.posts);
  
  const communityPosts = useMemo(() => {
    return getCommunityPosts(data, community);
  }, [data.posts, community]);

  useEffect(() => {
    sortNewest();
  }, [community]);

  return (
    <div className='home-page'>
      <CommunityPageHeader community={community} communityPosts={communityPosts}/>
      <PostList posts={communityPosts} showCommunity={false}/>
    </div>
  );
}

const CommunityPageHeader = ({ community, communityPosts }) => {
  return (
    <div className='home-page-header'>
      <h1 className="all-posts">{community.name}</h1>
      <SortingButtons />
      {}
      <p 
        className="x-posts" 
        dangerouslySetInnerHTML={{ __html: parseMarkdownLinks(community.description) }}
      />
      <p className='x-posts'> Created <TimeStamp date={community.startDate} /></p>
      <p className="x-posts">
        {communityPosts.length} {communityPosts.length === 1 ? "Post" : "Posts"}, {community.members.length} {community.members.length === 1 ? "Member" : "Members"}
      </p>
    </div>
  );
}

function getCommunityPosts(data, community) {
  return data.posts.filter(post => community.postIDs.includes(post._id));
}
