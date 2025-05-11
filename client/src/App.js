// ************** THIS IS YOUR APP'S ENTRY POINT. CHANGE THIS FILE AS NEEDED. **************
// ************** DEFINE YOUR REACT COMPONENTS in ./components directory **************
// App.js
import './stylesheets/App.css';

import { usePageContext, PageProvider } from './components/pageContext.js';
import { DataProvider, useDataContext } from './components/dataContext.js';
import { useState } from 'react';

import WelcomePage from './components/welcomePage.js';
import Banner from './components/banner.js';
import SideBar from './components/sidebar.js';
import HomePage from './components/home.js';
import CommunityPage from './components/communityPage.js';
import SearchResultsPage from './components/searchResultsPage.js';
import PostPage from './components/postPageView.js';
import CreateCommunityPage from './components/createCommunityPage.js';
import CreatePostPage from './components/createPostPage.js';
import CreateCommentPage from './components/createCommentPage.js';
import { UserProvider } from './components/userContext.js';


function App() {
  const [searchQuery, setSearchQuery] = useState("");


  const handleSearch = (query) => {
    setSearchQuery(query);
  }

  function PageContent() {
    const { data } = useDataContext();
    const { currentPage } = usePageContext();
    console.log('currentPage is:', currentPage);
    const selectedCommunity = data.communities.find(com => com._id === currentPage);
    const selectedPost = data.posts.find(post => post._id === currentPage);
  
    return (
      <>
        {currentPage === "welcome" && <WelcomePage />}
        {currentPage === "home" && <HomePage />}
        {selectedCommunity && <CommunityPage community={selectedCommunity} />} 
        {currentPage === "search results" && <SearchResultsPage searchQuery={searchQuery}/>}
        {selectedPost && <PostPage post={selectedPost} />} 
        {currentPage === "create community" && <CreateCommunityPage />}
        {currentPage === "create post" && <CreatePostPage />}
        {currentPage === "create comment" && <CreateCommentPage />}
      </>
    );
  }

  return (
    <UserProvider>
      <PageProvider>
        <DataProvider>
          <Banner onSearch={handleSearch} />
          <div className="container">
            <SideBar />
            <PageContent />
          </div>
        </DataProvider>
      </PageProvider>
    </UserProvider>
  );
}

export default App;

