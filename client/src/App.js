// App.js
import './stylesheets/App.css';
import { usePageContext, PageProvider } from './components/pageContext.js';
import { DataProvider, useDataContext } from './components/dataContext.js';
import { useState } from 'react';

import WelcomePage         from './components/welcomePage.js';
import Banner              from './components/banner.js';
import SideBar             from './components/sidebar.js';
import HomePage            from './components/home.js';
import CommunityPage       from './components/communityPage.js';
import SearchResultsPage   from './components/searchResultsPage.js';
import PostPage            from './components/postPageView.js';
import CreateCommunityPage from './components/createCommunityPage.js';
import CreatePostPage      from './components/createPostPage.js';
import CreateCommentPage   from './components/createCommentPage.js';
import { UserProvider }    from './components/userContext.js';

function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const handleSearch = query => setSearchQuery(query);

  return (
    <UserProvider>
      <PageProvider>
        <DataProvider>
          <Banner onSearch={handleSearch} />
          <div className="container">
            <SideBar />
            <PageContent searchQuery={searchQuery} /> 
          </div>
        </DataProvider>
      </PageProvider>
    </UserProvider>
  );
}

function PageContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data } = useDataContext();
  const { currentPage, currentCommunityId } = usePageContext();

  const selectedCommunity = data.communities.find(c => c._id === currentCommunityId);
  const selectedPost      = data.posts.find(p => p._id === currentPage);

  return (
    <>
      {currentPage === "welcome"           && <WelcomePage />}
      {currentPage === "home"              && <HomePage />}
      {currentPage === "create community"  && <CreateCommunityPage />}
      {currentPage === "create post"       && <CreatePostPage />}
      {currentPage === "create comment"    && <CreateCommentPage />}
      {currentPage === "search results"    && <SearchResultsPage searchQuery={searchQuery}/>}
      {currentPage === "community"         && selectedCommunity  && <CommunityPage community={selectedCommunity} />}
      {currentPage === "post"              && selectedPost       && <PostPage post={selectedPost} />}
    </>
  );
}

export default App;
