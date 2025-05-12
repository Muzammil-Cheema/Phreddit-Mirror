// src/components/CommunityPage.js
import '../stylesheets/home.css';

import PostList from './postList.js';
import SortingButtons from './sortingPosts.js';
import TimeStamp from './timestamp.js';
import { useEffect, useMemo } from 'react';
import { useDataContext } from './dataContext.js';
import { useUserContext } from './userContext.js';
import { parseMarkdownLinks } from '../utils/markdownUtils.js';

export default function CommunityPage({ community }) {
  const {
    data,
    getCommunityPosts,
    joinCommunity,
    leaveCommunity
  } = useDataContext();
  const { user } = useUserContext();

  const communityPosts = useMemo(
    () => getCommunityPosts(community._id, data.homeSort),
    [data.posts, data.comments, community._id, data.homeSort]
  );
  useEffect(() => {
  }, [community]);

  const creator = data.users?.find(u => u._id === community.creatorId);

  return (
    <div className='home-page'>
      <CommunityPageHeader
        community={community}
        creator={creator}
        user={user}
        joinCommunity={joinCommunity}
        leaveCommunity={leaveCommunity}
      />
      <PostList
        posts={communityPosts}
        showCommunity={false}
        showVotes={true}
      />
    </div>
  );
}

function CommunityPageHeader({
  community,
  creator,
  user,
  joinCommunity,
  leaveCommunity
}) {
  const isGuest = user?.guest === true;
  const isMember = !isGuest && user.communities?.includes(community._id);

  return (
    <div className='home-page-header'>
      <h1 className="all-posts">{community.name}</h1>
      <SortingButtons />

      <p
        className="x-posts"
        dangerouslySetInnerHTML={{ __html: parseMarkdownLinks(community.description) }}
      />

      <p className='x-posts'>
        Created by{' '}
        <strong>{creator?.displayName || 'Unknown'}</strong>{' '}
        on <TimeStamp date={community.startDate} />
      </p>

      {!isGuest && (
        isMember ? (
          <button
            onClick={() => leaveCommunity(community._id, user._id)}
          >
            Leave Community
          </button>
        ) : (
          <button
            onClick={() => joinCommunity(community._id, user._id)}
          >
            Join Community
          </button>
        )
      )}

      <p className="x-posts">
        {community.postIDs.length}{' '}
        {community.postIDs.length === 1 ? 'Post' : 'Posts'},{' '}
        {community.members.length}{' '}
        {community.members.length === 1 ? 'Member' : 'Members'}
      </p>
    </div>
  );
}