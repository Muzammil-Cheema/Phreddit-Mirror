import '../stylesheets/post.css';
import '../stylesheets/postPageView.css';
import { parseMarkdownLinks }    from '../utils/markdownUtils.js';
import CommentList               from './commentList.js';
import TimeStamp                 from './timestamp.js';
import { useEffect }             from 'react';
import { useDataContext }        from './dataContext.js';
import { usePageContext }        from './pageContext.js';
import { useUserContext }        from './userContext.js';
import { findCommunity, findLinkFlair } from './post.js';

export default function PostPage({ post }) {
  const { data, updatePosts } = useDataContext();
  const { setCurrentPage, setRepliedToObjectID, setRepliedToPostID } = usePageContext();
  const { user } = useUserContext();
  const isGuest = user?.guest === true;

  useEffect(() => {
    // increment local view count
    setRepliedToPostID(post._id);
    updatePosts(prev =>
      prev.map(p =>
        p._id === post._id ? { ...p, views: p.views + 1 } : p
      )
    );
  }, []);

  return (
    <div className="post-page">
      <div className='post-header'>
        <span className='post-community'>
          {findCommunity({ data }, post)}
        </span>
        <span className='separator'>|</span>
        <TimeStamp date={post.postedDate}/>
      </div>

      <p className="post-author">{post.createdBy.displayName}</p>
      <h1 className="post-title">{post.title}</h1>
      <p className="post-linkFlair">
        {findLinkFlair({ data }, post)}
      </p>
      <p
        className="post-content"
        dangerouslySetInnerHTML={{ __html: parseMarkdownLinks(post.content) }}
      />

      <p className="post-stats">
        Views: {post.views}, Comments: {post.commentIDs.length}, Votes: {post.voteCount}
      </p>

      {/* hide Add a Comment button for guests */}
      {!isGuest && (
        <button
          onClick={() =>
            handleDirectComment({ setCurrentPage, setRepliedToObjectID }, post._id)
          }
        >
          Add a Comment
        </button>
      )}

      <hr className='separator' />

      {/* pass isGuest so comments can disable their controls */}
      <CommentList post={post} isGuest={isGuest} />
    </div>
  );
}

function handleDirectComment({ setCurrentPage, setRepliedToObjectID }, postID) {
  setRepliedToObjectID(postID);
  setCurrentPage("create comment");
}