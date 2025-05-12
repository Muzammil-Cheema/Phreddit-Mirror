import '../stylesheets/banner.css';
import { usePageContext } from './pageContext.js';
import { useUserContext } from './userContext.js';
import { useState } from 'react';


export default function Banner({onSearch}) {
    return <div className="banner">
        <WebsiteTitle />
        <SearchBar onSearch={onSearch} />
        <LogoutButton />
        <CreatePost />
    </div>;
};

const WebsiteTitle = () => {
    const {setCurrentPage} = usePageContext();
    return <h1 className="website-title" onClick={() => {setCurrentPage("home")}}> Phreddit </h1>;
};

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
    const { user, logout } = useUserContext();
    const { setCurrentPage } = usePageContext();
    const isGuest = user?.guest === true;

    const returnToWelcome = () => {
        logout();
        setCurrentPage("welcome");
    };

    return (
      <button
        className="logout-button"
        onClick={returnToWelcome}
      >
        {isGuest ? "Login" : "Logout" }
      </button>
    );
};

const CreatePost = () => {
    const {currentPage, setCurrentPage} = usePageContext();
    return <button className="create-post-button"
        style={{backgroundColor: currentPage === "create post" ? " rgb(255, 69, 0, 0.7)" : "", 
        color: currentPage === "create post" ? "white" : ""}}
        onClick={() => {setCurrentPage("create post")}}> 
        Create Post </button>;
};