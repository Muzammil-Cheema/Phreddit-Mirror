// src/components/comment.js
import TimeStamp from './timestamp.js';
import { parseMarkdownLinks } from '../utils/markdownUtils.js';
import { useDataContext } from './dataContext.js';
import { usePageContext } from './pageContext.js';
import { useUserContext } from './userContext.js';

export default function Comment({ commentID, level }) {
  const { data } = useDataContext();
  const { setCurrentPage, setRepliedToObjectID, repliedToPostID } = usePageContext();
  const { user } = useUserContext();
  const isGuest = user?.guest === true;
  const comment = data.comments.find(c => c._id === commentID);

  if (!comment) {
    console.warn(`[Comment] No comment found for ID ${commentID}`);
    return null;
  }
  console.log('[Comment] Rendering', commentID);
  console.log('[Comment] comment.commentIDs:', comment.commentIDs);
  const replies = Array.isArray(comment.commentIDs)
    ? data.comments
        .filter(c => comment.commentIDs.includes(c._id))
        .sort((a, b) => new Date(b.commentedDate) - new Date(a.commentedDate))
    : [];
  console.log(`[Comment] Replies for ${commentID}:`, replies.map(r => r._id));
  function handleReply() {
    setRepliedToObjectID(commentID);
    setCurrentPage('create comment');
  }

  return (
    <div className="comment" style={{ marginLeft: level * 30 }}>
      <div className="comment-header">
        <span className="comment-author">{comment.createdBy.displayName}</span>
        <span className="separator"> | </span>
        <span className="comment-timestamp">
          <TimeStamp date={comment.commentedDate} />
        </span>
      </div>
      <div
        className="comment-content"
        dangerouslySetInnerHTML={{ __html: parseMarkdownLinks(comment.content) }}
      />
      <button className="reply-button" disabled={isGuest} onClick={handleReply}>
        Reply
      </button>
      {replies.length > 0 && (
        <div className="comment-list">
          {replies.map(r => (
            <Comment
              key={r._id}
              commentID={r._id}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}