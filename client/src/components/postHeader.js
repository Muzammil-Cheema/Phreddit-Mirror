import TimeStamp from './timestamp';
import { findCommunity, findLinkFlair } from './post';
import { useDataContext } from './dataContext';

const PostHeader = ({ post }) => {
    const { data } = useDataContext();
    const communityName = findCommunity({ data }, post);
    const linkFlair = findLinkFlair({ data }, post);
  return (
    <div className="post-header">
      <div className="meta">
        {communityName && (
          <div className="meta-add">
            <span className="community">{communityName}</span>
            <span className="separator">|</span>
          </div>
        )}
        <span className="timestamp">
          <TimeStamp date={post.postedDate}/>
        </span>
      </div>

      <div className="author">
        <span>{post.postedBy}</span>
      </div>

      <h1 className="post-title">{post.title}</h1>

      <div className="flair">{linkFlair}</div>


    </div>
  );
};
export default PostHeader;