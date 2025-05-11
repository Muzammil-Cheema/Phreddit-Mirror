// src/components/home.js
import '../stylesheets/home.css';
import Post from './post.js';
import { useDataContext } from './dataContext.js';
import { useUserContext } from './userContext.js';
import { usePageContext } from './pageContext.js';

export default function HomePage() {
  const { data } = useDataContext();
  const { user } = useUserContext();
  const { homeSort, setHomeSort } = usePageContext();
  const { getHomePageLists } = useDataContext();

  if (!user || !data.posts.length) {
    return <div className="home-page">Loading posts…</div>;
  }

  const { homePosts, otherPosts } = getHomePageLists(
    user.communities || [], 
    homeSort
  );

  const totalPosts = homePosts.length + otherPosts.length;

  return (
    <div className="home-page">
      <HomePageHeader 
        total={totalPosts} 
        sort={homeSort} 
        onSortChange={setHomeSort} 
      />

      <section className="sublist">
        <h2>Your Communities’ Posts</h2>
        {homePosts.map(post => (
          <Post 
            key={post._id} 
            post={post} 
            showCommunity={true} 
            showVotes={true} 
          />
        ))}
      </section>

      <hr className="divider"/>

      <section className="sublist">
        <h2>Other Posts</h2>
        {otherPosts.map(post => (
          <Post 
            key={post._id} 
            post={post} 
            showCommunity={true} 
            showVotes={true} 
          />
        ))}
      </section>
    </div>
  );
}

function HomePageHeader({ total, sort, onSortChange }) {
  const labels = { newest: 'Newest', oldest: 'Oldest', active: 'Active' };
  return (
    <div className='home-page-header'>
      <h1>All Posts</h1>
      <div className='sort-buttons'>
        {Object.entries(labels).map(([key, label]) => (
          <button
            key={key}
            onClick={() => onSortChange(key)}
            className={sort === key ? 'active' : ''}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="x-posts">{total} Posts</p>
    </div>
  );
}
