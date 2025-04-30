import '../stylesheets/post.css';
import '../stylesheets/postPageView.css';
import { parseMarkdownLinks } from '../utils/markdownUtils.js';
import CommentList from './commentList.js';
import TimeStamp from './timestamp.js';

import { useEffect } from 'react';
import { useDataContext } from './dataContext.js';
import { usePageContext } from './pageContext.js';
import { findCommunity, findLinkFlair } from './post.js';

export default function PostPage({ post }) {
    const { data } = useDataContext();
    const { updatePosts } = useDataContext();
    const { setCurrentPage, setRepliedToObjectID, setRepliedToPostID } = usePageContext();

    useEffect(() => {
        setRepliedToPostID(post._id);    
        updatePosts(prevPosts => 
            prevPosts.map(p => 
                p._id === post._id ? { ...p, views: p.views + 1 } : p
            )
        );
    }, []); 

    return (
        <div className="post-page">
            <div className='post-header'>
                <span className='post-community'>{findCommunity({ data }, post)}</span>
                <span className='separator'>|</span>
                <TimeStamp date={post.postedDate}/>
            </div>

            <p className="post-author"> {post.postedBy} </p>

            <h1 className="post-title"> {post.title} </h1>

            <p className="post-linkFlair"> {findLinkFlair({ data }, post)} </p>

            <p 
              className="post-content" 
              dangerouslySetInnerHTML={{ __html: parseMarkdownLinks(post.content) }} 
            />

            <p className="post-stats"> Views: {post.views}, Comments: {post.commentIDs.length} </p>

            <button onClick={() => handleDirectComment({setCurrentPage, setRepliedToObjectID}, post._id)}> Add a Comment </button>
            
            <hr className='separator'></hr>

            <CommentList post={post} />
        </div>
    ); 
}

function handleDirectComment({setCurrentPage, setRepliedToObjectID}, postID) {
    setRepliedToObjectID(postID);
    setCurrentPage("create comment");
}
