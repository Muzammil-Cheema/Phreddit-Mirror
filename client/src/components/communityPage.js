// src/components/CommunityPage.js
import '../stylesheets/home.css';

import PostList from './postList.js';
import SortingButtons from './sortingPosts.js';
import TimeStamp from './timestamp.js';
import { useEffect, useMemo } from 'react';
import { useDataContext } from './dataContext.js';
import { useUserContext } from './userContext.js';
import { useSorting } from './sortingPosts.js';
import { parseMarkdownLinks } from '../utils/markdownUtils.js';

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
  const { user } = useUserContext();
  const { updateCommunity } = useDataContext();

  const isGuest  = user?.guest === true;
  const isMember = !isGuest && community.members.includes(user.displayName);

  const handleToggleMembership = async () => {
    const newMembers = isMember
      ? community.members.filter(m => m !== user.displayName)
      : [...community.members, user.displayName];


      await updateCommunity(community._id, { members: newMembers });
  };

  return (
    <div className='home-page-header'>
      <h1 className="all-posts">{community.name}</h1>
      <SortingButtons />
      <p 
        className="x-posts" 
        dangerouslySetInnerHTML={{ __html: parseMarkdownLinks(community.description) }}
      />
      <p className='x-posts'> Created <TimeStamp date={community.startDate} /> by {community.createdBy.displayName}</p>
      <p className="x-posts">
        {communityPosts.length} {communityPosts.length === 1 ? "Post" : "Posts"}, {community.members.length} {community.members.length === 1 ? "Member" : "Members"}
      </p>

      {// only show join/leave for non-guests
        !isGuest && (
          <button
            className={`membership-button ${isMember ? 'leave' : 'join'}`}
            onClick={handleToggleMembership}
          >
            {isMember ? 'Leave Community' : 'Join Community'}
          </button>
        )
      }
    </div>
  );
}

function getCommunityPosts(data, community) {
  return data.posts.filter(post => community.postIDs.includes(post._id));
}
