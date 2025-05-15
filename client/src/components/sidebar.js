// src/components/sidebar.js
import '../stylesheets/sidebar.css';
import { usePageContext } from './pageContext.js';
import { useDataContext } from './dataContext.js';
import { useUserContext } from './userContext.js';

export default function SideBar() {
  return (
    <div className="sidebar">
      <HomeLink />
      <CreateCommunityButton />
      <CommunityList />
    </div>
  );
}

const HomeLink = () => {
  const { currentPage, setCurrentPage } = usePageContext();

  return (
    <a
      className="home-link"
      style={{
        backgroundColor: currentPage === 'home' ? 'rgb(255, 69, 0, 0.7)' : '',
        color: currentPage === 'home' ? 'white' : '',
      }}
      onClick={() => setCurrentPage('home')}
    >
      Home
    </a>
  );
};

const CreateCommunityButton = () => {
  const { currentPage, setCurrentPage } = usePageContext();
  const { user } = useUserContext();
  const isGuest = user?.guest === true;

  return (
    <button
      className={`create-community-button ${isGuest ? 'disabled' : ''}`}
      style={{
        backgroundColor:
          currentPage === 'create community' ? 'rgba(255, 69, 0, 0.7)' : '',
        color: currentPage === 'create community' ? 'white' : '',
      }}
      disabled={isGuest}
      onClick={isGuest ? undefined : () => setCurrentPage('create community')}
    >
      Create Community
    </button>
  );
};

const CommunityList = () => {
  const { currentPage, setCurrentPage } = usePageContext();
  const { data } = useDataContext();
  const { user } = useUserContext();

  const isGuest = user?.guest === true;
  const communities = isGuest ? data.communities
    : (() => {
        const mine = [];
        const others = [];
        data.communities.forEach(c => {
          if (c.members.includes(user.displayName)) 
            mine.push(c);
          else 
            others.push(c);
        });
        return [...mine, ...others];
      })();


  return (
    <div>
      <label className="community-list-label">Communities</label>
      <ol className="community-list">
        {communities.map((community) => (
          <li key={community._id}>
            <button
              style={{
                backgroundColor:
                  currentPage === community._id ? 'rgb(255, 69, 0, 0.7)' : '',
                color: currentPage === community._id ? 'white' : '',
              }}
              onClick={() => setCurrentPage(community._id)}
            >
              {community.name}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
};
