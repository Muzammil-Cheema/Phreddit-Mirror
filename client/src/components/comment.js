// src/components/comment.js
import React from 'react';
import TimeStamp from './timestamp.js';
import { parseMarkdownLinks } from '../utils/markdownUtils.js';
import { useDataContext } from './dataContext.js';
import { usePageContext } from './pageContext.js';
import { useUserContext } from './userContext.js';

export default function Comment({ commentID, level }) {
  const { data, voteComment } = useDataContext();
  const { setCurrentPage, setRepliedToObjectID } = usePageContext();
  const { user } = useUserContext();
  const isGuest = user?.guest === true;

  const comment = data.comments.find(c => c._id === commentID);
  if (!comment) {
    console.warn(`⚠️ [Comment] No comment found for ID ${commentID}`);
    return null;
  }

  // Threaded replies
  const replies = Array.isArray(comment.commentIDs)
    ? data.comments
        .filter(c => comment.commentIDs.includes(c._id))
        .sort((a, b) => new Date(b.commentedDate) - new Date(a.commentedDate))
    : [];

  function handleReply() {
    setRepliedToObjectID(commentID);
    setCurrentPage('create comment');
  }

  // Vote handlers
  const handleUpvote = () => voteComment(commentID, 'upvote');
  const handleDownvote = () => {
    if (comment.voteCount > 0) {
      voteComment(commentID, 'downvote');
    }
  };

  const downDisabled = isGuest || comment.voteCount === 0;

  return (
    <div className="comment" style={{ marginLeft: level * 30 }}>
      <div className="comment-header">
        <span className="comment-author">{comment.commentedBy}</span>
        <span className="separator"> | </span>
        <span className="comment-timestamp">
          <TimeStamp date={comment.commentedDate} />
        </span>
      </div>

      <div
        className="comment-content"
        dangerouslySetInnerHTML={{ __html: parseMarkdownLinks(comment.content) }}
      />

      {/* ── Vote Controls ── */}
      <div className="comment-vote-controls">
        <button
          onClick={handleUpvote}
          disabled={isGuest}
          style={{
            minWidth:  0,
            minHeight: 0,
            width: '50px',
            height: '25px',
            fontSize: '0.8rem',  
            padding: '4px 6px',         
            backgroundColor: '#f5f5f5',  
            border: '1px solid #ccc',   
            borderRadius: '3px',        
            cursor: isGuest ? 'not-allowed' : 'pointer'
          }}        
        >▲</button>

        <span className="comment-vote-count">
          {comment.voteCount}
        </span>

        <button
          onClick={handleDownvote}
          disabled={downDisabled}
          className={downDisabled ? 'disabled' : ''}
          style={{
            minWidth:  0,
            minHeight: 0,
            width: '50px',
            height: '25px',
            fontSize: '0.8rem',  
            padding: '4px 6px',         
            backgroundColor: '#f5f5f5',  
            border: '1px solid #ccc',   
            borderRadius: '3px',        
            cursor: isGuest ? 'not-allowed' : 'pointer'
          }}        
        >▼</button>
      </div>

      {/* ── Reply Button ── */}
      <button className="reply-button" disabled={isGuest} onClick={handleReply}>
        Reply
      </button>

      {/* ── Nested Replies ── */}
      {replies.length > 0 && (
        <div className="comment-list">
          {replies.map(r => (
            <Comment key={r._id} commentID={r._id} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}
