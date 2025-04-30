// src/components/commentList.js
import Comment from './comment.js';
import { useDataContext } from './dataContext.js';

const CommentList = ({ post, level = 0 }) => {
  const { data } = useDataContext();
  console.log('🔍 [CommentList] data.comments:', data.comments);
  console.log('🔍 [CommentList] post.commentIDs:', post.commentIDs);
  const postComments = Array.isArray(post.commentIDs)
    ? data.comments
        .filter(c => post.commentIDs.includes(c._id))
        .sort((a, b) => new Date(b.commentedDate) - new Date(a.commentedDate))
    : [];
  return (
    <div className="comment-list">
      {postComments.map(c => (
        <Comment
          key={c._id}
          commentID={c._id}
          level={level}
        />
      ))}
    </div>
  );
};
export default CommentList;