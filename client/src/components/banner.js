import '../stylesheets/banner.css';
import { usePageContext } from './pageContext.js';
import { useUserContext } from './userContext.js';
import { useState } from 'react';


export default function Banner({onSearch}) {
    const { user } = useUserContext();
    const isGuest = user?.guest === true;

    return <div className="banner">
        <WebsiteTitle />
        <UserProfileButton />
        <SearchBar onSearch={onSearch} />
        {!isGuest && <LogoutButton />}
        <CreatePost />
    </div>;
};

const WebsiteTitle = () => {
    const {setCurrentPage} = usePageContext();
    return <h1 className="website-title" onClick={() => {setCurrentPage("welcome")}}> Phreddit </h1>;
};

function UserProfileButton() {
    const { user } = useUserContext();
    const { setCurrentPage } = usePageContext();
  
    const isGuest = !user || user.guest === true;
    const label   = isGuest ? 'Guest' : user.displayName;
  
    return (
      <button
        className="user-profile-button"
        disabled={isGuest}
        onClick={() => {
          if (!isGuest) {
            console.log("User before opening profile page ", user);
            setCurrentPage(user._id); //Navigates to profile of user based on id field
          }
        }}
      >
        {label}
      </button>
    );
  }

const SearchBar = ({ onSearch }) => {
    const { setCurrentPage } = usePageContext();
    const [searchText, setSearchText] = useState('');

    const keyPress = (e) => {
        if (e.key === 'Enter'){
            if(onSearch){
                setCurrentPage("search results");
                onSearch(searchText);
            }
        }
    };

    return (<input className="search-bar" type="text" placeholder="Search Phreddit..." value={searchText} 
    onChange={(e) => setSearchText(e.target.value)} onKeyDown={keyPress} />
    );
};

const LogoutButton = () => {
    const { logout } = useUserContext();
    const { setCurrentPage } = usePageContext();

    const handleLogout = () => {
        logout();
        setCurrentPage("welcome");
    };

    return (
      <button
        className="logout-button"
        onClick={handleLogout}
      >
        Logout
      </button>
    );
};

const CreatePost = () => {
    const {currentPage, setCurrentPage} = usePageContext();
    const { user } = useUserContext();
    const isGuest = !user || user.guest === true;

    return <button className="create-post-button"
        disabled={isGuest}
        style={{
            backgroundColor: currentPage === "create post" ? " rgb(255, 69, 0, 0.7)" : "", 
            color: currentPage === "create post" ? "white" : ""
        }}
        onClick={() => { if(!isGuest) setCurrentPage("create post");}}> 
        Create Post </button>;
};