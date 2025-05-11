// src/components/sidebar.js
import '../stylesheets/sidebar.css';
import { usePageContext }  from './pageContext.js';
import { useDataContext }  from './dataContext.js';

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
        backgroundColor: currentPage === 'home' ? 'rgba(255,69,0,0.7)' : '',
        color:           currentPage === 'home' ? 'white' : '',
      }}
      onClick={() => setCurrentPage('home')}
    >
      Home
    </a>
  );
};

const CreateCommunityButton = () => {
  const { currentPage, setCurrentPage } = usePageContext();
  return (
    <button
      className="create-community-button"
      style={{
        backgroundColor:
          currentPage === 'create community' ? 'rgba(255,69,0,0.7)' : '',
        color:
          currentPage === 'create community' ? 'white' : '',
      }}
      onClick={() => setCurrentPage('create community')}
    >
      Create Community
    </button>
  );
};

const CommunityList = () => {
  const { currentPage, setCurrentPage, setCurrentCommunityId } = usePageContext();
  const { data } = useDataContext();

  return (
    <div>
      <label className="community-list-label">Communities</label>
      <ol className="community-list">
        {data.communities.map(community => (
          <li key={community._id}>
            <button
              style={{
                backgroundColor:
                  currentPage === 'community' &&
                  community._id === usePageContext().currentCommunityId
                    ? 'rgba(255,69,0,0.7)'
                    : '',
                color:
                  currentPage === 'community' &&
                  community._id === usePageContext().currentCommunityId
                    ? 'white'
                    : '',
              }}
              onClick={() => {
                setCurrentCommunityId(community._id);
                setCurrentPage('community');
              }}
            >
              {community.name}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
};
