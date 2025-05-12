// import '../stylesheets/post.css';

import TimeStamp from './timestamp.js';
import { useDataContext } from './dataContext.js';
import { usePageContext } from './pageContext.js';

export default function Post({post, showCommunity}) {
    const { data } = useDataContext();
    const { setCurrentPage } = usePageContext();
    const truncatedContent = post.content.length > 80 ? post.content.slice(0, 80) + "..." : post.content;

    return (
        <div className='post' onClick={() => handlePostClick({setCurrentPage}, post._id)}>
            <div className='post-header'>
                {showCommunity && <span className='post-community'>{findCommunity({ data }, post)}</span>}
                {showCommunity && <span className='separator'>|</span>}
                <span className='post-author'>{post.createdBy.displayName}</span>
                <span className='separator'>|</span>
                <TimeStamp date={post.postedDate}/>
            </div>

            <div className='post-middle'>
                <h2 className='post-title'>{post.title}</h2>
                <span className='post-linkFlair'>{findLinkFlair({ data }, post)}</span>
                <p className='post-content'>{truncatedContent}</p>
            </div>

            <div className='post-stats'>
                <span>Views: {post.views} Comments: {post.commentIDs.length} Votes: {post.voteCount}</span>
            </div>            
        </div>
    );
};

export function findCommunity({ data }, post) {
    const community = data.communities.find(com =>
      com.postIDs.some(pid => pid.toString() === post._id.toString())
    );
    return community ? community.name : null;
  }

export function findLinkFlair({ data }, post) {
    if (!post.linkflairID) return null;
    const flair = data.linkFlairs.find(
      fl => fl._id.toString() === post.linkflairID.toString()
    );
    return flair ? flair.content : null;
  }

function handlePostClick({setCurrentPage}, postID){
    setCurrentPage(postID);
}