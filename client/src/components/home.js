// src/components/home.js
import '../stylesheets/home.css';

import Post from './post.js';
import SortingButtons from './sortingPosts.js';
import { useDataContext } from './dataContext.js';
import { useSorting } from './sortingPosts.js'; 
import { useEffect, useRef} from 'react';



export default function HomePage() {
    const { data } = useDataContext();
    const { sortNewest } = useSorting();

    console.log('HomePage sees data.posts =', data.posts);
    console.log("Communities", data.communities);
   
    const postsInitiallySorted = useRef(false);
    useEffect(() => {
      if (!postsInitiallySorted.current && data.posts.length > 0){
        sortNewest();
        postsInitiallySorted.current = true;
      }
    }, [data.posts]);

    return (
      <div className='home-page'>
          <HomePageHeader postCount={data.posts.length} />
          {data.posts.map((post) => (
              <Post key={post._id} post={post} showCommunity={true} />
          ))}
      </div>
    );
}

const HomePageHeader = ({ postCount }) => {
  return (
    <div className='home-page-header'>
      <h1 className="all-posts">All Posts</h1>
      <SortingButtons />
      <p className="x-posts">{postCount} Posts</p>
    </div>
  );
}
