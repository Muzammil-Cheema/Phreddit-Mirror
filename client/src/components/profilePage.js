import '../stylesheets/profilePage.css';
import { useState } from 'react';
import { useDataContext } from './dataContext.js';
import { usePageContext } from './pageContext.js';

export default function ProfilePage({ user }) {
  console.log("Profile page rendered for ", user);
  const { data, deleteCommunity, deletePost, deleteComment } = useDataContext();
  const { setCurrentPage, setRepliedToObjectID} = usePageContext();

  // Format “Member since” date
  const memberSince = new Date(user.createdAt).toLocaleDateString(undefined, {
    year:  'numeric',
    month: 'long',
    day:   'numeric',
  });

  // Which tab is active
  const [activeTab, setActiveTab] = useState('posts');

  // Filter only items the current user created
  const myCommunities = data.communities.filter(c => c.createdBy._id === user._id);
  const myPosts = data.posts.filter(p => p.createdBy._id === user._id);
  const myComments = data.comments.filter(c => c.createdBy._id === user._id);


//helpers to find the parent post of a given comment
function containsComment(commentIds, targetId, allComments) {
  for (let id of commentIds) {
    if (id === targetId) return true;
    const child = allComments.find(c => c._id === id);
    if (child && child.commentIDs?.length) {
      if (containsComment(child.commentIDs, targetId, allComments)) return true;
    }
  }
  return false;
}

function findParentPost(commentId, allPosts, allComments) {
  return allPosts.find(post =>
    containsComment(post.commentIDs, commentId, allComments)
  );
}


  return (
    <div className="profile-page">
      <h2 className="profile-display-name">{user.displayName}</h2>

      <div className="profile-detail">
        <span className="profile-label">Email: </span>
        <span className="profile-value">{user.email}</span>
      </div>
      <div className="profile-detail">
        <span className="profile-label">Member since: </span>
        <span className="profile-value">{memberSince}</span>
      </div>
      <div className="profile-detail">
        <span className="profile-label">Reputation: </span>
        <span className="profile-value">{user.reputation}</span>
      </div>

      <div className="profile-tabs">
        <button
          className={activeTab === 'posts' ? 'active' : ''}
          onClick={() => setActiveTab('posts')}
        >Posts</button>
        <button
          className={activeTab === 'communities' ? 'active' : ''}
          onClick={() => setActiveTab('communities')}
        >Communities</button>
        <button
          className={activeTab === 'comments' ? 'active' : ''}
          onClick={() => setActiveTab('comments')}
        >Comments</button>
      </div>

      <div className="profile-listing">
        {activeTab === 'communities' && (
          myCommunities.length > 0 ? (
            <ul>
              {myCommunities.map(c => (
                <li key={c._id}>
                  {/* EDIT */}
                  <button
                    className="link-button"
                    onClick={() => {
                      setRepliedToObjectID(c._id);
                      setCurrentPage('create community');
                    }}
                  >{c.name}</button>
                  {/* DELETE */}
                  <button onClick={() => {
                      if (window.confirm('Delete this community and all its posts/comments?')) {
                        deleteCommunity(c._id);
                      }
                    }}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          ) : <p>You haven't created any communities.</p>
        )}

        {activeTab === 'posts' && (
          myPosts.length > 0 ? (
            <ul>
              {myPosts.map(p => (
                <li key={p._id}>
                  <button
                    className="link-button"
                    onClick={() => {
                      setRepliedToObjectID(p._id);
                      setCurrentPage('create post');
                    }}
                  >{p.title}</button>
                  <button onClick={() => {
                      if (window.confirm('Delete this post and all its comments?')) {
                        deletePost(p._id);
                      }
                    }}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          ) : <p>You haven't created any posts.</p>
        )}

        {activeTab === 'comments' && (
          myComments.length > 0 ? (
            <ul>
              {myComments.map(c => {
                const parent = findParentPost(c._id, data.posts, data.comments);
                const snippet = c.content.slice(0, 20);
                return (
                  <li key={c._id}>
                    <button
                      className="link-button"
                      onClick={() => {
                        setRepliedToObjectID(c._id);
                        setCurrentPage('create comment');
                      }}
                    >
                      {parent?.title || 'Unknown'}: “{snippet}”...
                    </button>
                    <button onClick={() => {
                      if (window.confirm('Delete this comment and all its replies?')) {
                        deleteComment(c._id);
                      }
                    }}
                  >
                      Delete
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : <p>You haven't created any comments.</p>
        )}
      </div>
    </div>
  );
}