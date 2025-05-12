// ************** THIS IS YOUR APP'S ENTRY POINT. CHANGE THIS FILE AS NEEDED. **************
// ************** DEFINE YOUR REACT COMPONENTS in ./components directory **************
// App.js
import './stylesheets/App.css';

import { usePageContext, PageProvider } from './components/pageContext.js';
import { DataProvider, useDataContext } from './components/dataContext.js';
import { UserProvider } from './components/userContext.js';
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


function InnerApp() {
  const { currentPage } = usePageContext();
  const [searchQuery, setSearchQuery] = useState("");

  const { data } = usePageContext();
  const selectedCommunity = useDataContext().data.communities.find(c => c._id === currentPage);
  const selectedPost      = useDataContext().data.posts.find(p => p._id === currentPage);

  const handleSearch = (q) => setSearchQuery(q);

  // 1) Welcome screen: no banner/sidebar
  if (currentPage === "welcome") {
    return <WelcomePage />;
  }

  // 2) Everything else: banner + sidebar + page content
  

  return (
    <>
      <Banner onSearch={handleSearch} />
      <div className="container">
        <SideBar />
        {currentPage === "home"               && <HomePage />}
        {selectedCommunity                     && <CommunityPage community={selectedCommunity} />}
        {currentPage === "search results"     && <SearchResultsPage searchQuery={searchQuery} />}
        {selectedPost                          && <PostPage post={selectedPost} />}
        {currentPage === "create community"   && <CreateCommunityPage />}
        {currentPage === "create post"        && <CreatePostPage />}
        {currentPage === "create comment"     && <CreateCommentPage />}
      </div>
    </>
  );
}

export default function App() {
  return (
    <UserProvider>
      <PageProvider>
        <DataProvider>
          <InnerApp />
        </DataProvider>
      </PageProvider>
    </UserProvider>
  );
}