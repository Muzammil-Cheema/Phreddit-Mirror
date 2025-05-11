// src/components/dataContext.js
import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { useUserContext } from "./userContext";

const DataContext = createContext();

export function DataProvider({ children }) {
  const [data, setData] = useState({
    communities: [],
    posts: [],
    comments: [],
    linkFlairs: []
  });
  // Fetch all collections on mount
  useEffect(() => {
    Promise.all([
      axios.get('http://localhost:8000/communities'),
      axios.get('http://localhost:8000/posts'),
      axios.get('http://localhost:8000/comments'),
      axios.get('http://localhost:8000/linkflairs')
    ])
    .then(([comRes, postRes, comtRes, flairRes]) => {
      const communities = comRes.data.map(c => ({   //Make sure that date objects are correctly stored (not in string format when reading from DB)
        ...c,
        startDate: new Date(c.startDate),
      }));
  
      const posts = postRes.data.map(p => ({
        ...p,
        postedDate: new Date(p.postedDate),
      }));
  
      const comments = comtRes.data.map(c => ({
        ...c,
        commentedDate: new Date(c.commentedDate),
      }));
  
      const linkFlairs = flairRes.data; // no date fields to parse
  
      setData({
        communities,
        posts,
        comments,
        linkFlairs,
      });
    })
    .catch(err => console.error('Error loading data:', err));
  }, []);

  // Update functions: update local state and persist to backend. PUT whole arrays either using a function or an updated array. 
  const updateCommunities = (updater) => {
    setData(prev => {
      const communities = typeof updater === 'function'
        ? updater(prev.communities)
        : updater;
      axios.put('http://localhost:8000/communities', communities)
        .catch(err => console.error('Error updating communities:', err));
      return { ...prev, communities };
    });
  };

  const updatePosts = (updater) => {
    setData(prev => {
      const posts = typeof updater === 'function'
        ? updater(prev.posts)
        : updater;
      axios.put('http://localhost:8000/posts', posts)
        .catch(err => console.error('Error updating posts:', err));
      return { ...prev, posts };
    });
  };

  const updateComments = (updater) => {
    setData(prev => {
      const comments = typeof updater === 'function'
        ? updater(prev.comments)
        : updater;
      axios.put('http://localhost:8000/comments', comments)
        .catch(err => console.error('Error updating comments:', err));
      return { ...prev, comments };
    });
  };

  const updateLinkFlairs = (updater) => {
    setData(prev => {
      const linkFlairs = typeof updater === 'function'
        ? updater(prev.linkFlairs)
        : updater;
      axios.put('http://localhost:8000/linkflairs', linkFlairs)
        .catch(err => console.error('Error updating linkflairs:', err));
      return { ...prev, linkFlairs };
    });
  };

  // POST single items to the db
  const createCommunity = async ({ name, description, members }) => {
    const { data: created } = await axios.post(
      'http://localhost:8000/communities',
      { name, description, members }
    );

    created.startDate = new Date(created.startDate);

    setData(prev => ({
      ...prev,
      communities: [...prev.communities, created],
    }));

    return created;
  };

  const createPost = async (postInfo) => {
    try {
      const { data: created } = await axios.post(
        'http://localhost:8000/posts',
        postInfo
      );

      created.postedDate = new Date(created.postedDate);

      setData(prev => ({
        ...prev,
        posts: [...prev.posts, created],
      }));
      return created;
    } catch (err) {
      console.error('Failed to create post:', err.response?.data);
      throw err;
    }
  };

  const createComment = async (commentInfo) => {
    try {
      const { data: created } = await axios.post(
        'http://localhost:8000/posts',
        commentInfo
      );

      created.postedDate = new Date(created.postedDate);

      setData(prev => ({
        ...prev,
        comments: [...prev.comments, created],
      }));
      return created;
    } catch (err) {
      console.error('Failed to create comment:', err.response?.data);
      throw err;
    }
  } 

  const createLinkFlair = async (content) => {
    const { data: newFlair } = await axios.post('http://localhost:8000/linkflairs', { content });
    setData(prev => ({
      ...prev,
      linkFlairs: [...prev.linkFlairs, newFlair],
    }));
    return newFlair;
  };

  const getHomePageLists = (userComms = [], sortOrder = "newest") => {
  const mine  = data.posts.filter(p => userComms.includes(p.communityId));
  const other = data.posts.filter(p => !userComms.includes(p.communityId));
  const comp = {
    newest:  (a,b) => new Date(b.postedDate) - new Date(a.postedDate),
    oldest:  (a,b) => new Date(a.postedDate) - new Date(b.postedDate),
    active:  (a,b) => {
      const lastDate = arr =>
        data.comments
          .filter(c => c.parentId === arr._id)
          .map(c => new Date(c.commentedDate))
          .sort((x,y)=>y-x)[0] || new Date(arr.postedDate);
      return lastDate(b) - lastDate(a);
    }
  }[sortOrder];

  return {
    homePosts:  [...mine].sort(comp),
    otherPosts: [...other].sort(comp)
  };
};
const getCommunityPosts = (commId, sortOrder="newest") => {
    const posts = data.posts.filter(p => p.communityId===commId);
    const comp = {
      newest: (a,b) => new Date(b.postedDate)-new Date(a.postedDate),
      oldest: (a,b) => new Date(a.postedDate)-new Date(b.postedDate),
      active: (a,b) => {
        const last = post =>
          data.comments
            .filter(c=>c.parentId===post._id)
            .map(c=>new Date(c.commentedDate))
            .sort((x,y)=>y-x)[0]||new Date(post.postedDate);
        return last(b)-last(a);
      }
    }[sortOrder];
    return [...posts].sort(comp);
  };

  const joinCommunity = async (communityId, userId) => {
    await axios.post(`http://localhost:8000/communities/${communityId}/join`, { userId });
    // locally update member list
    updateCommunities(comms =>
      comms.map(c =>
        c._id===communityId
          ? { ...c, members: [...c.members, userId], memberCount: c.memberCount+1 }
          : c
      )
    );
  };

  const leaveCommunity = async (communityId, userId) => {
    await axios.post(`http://localhost:8000/communities/${communityId}/leave`, { userId });
    updateCommunities(comms =>
      comms.map(c =>
        c._id===communityId
          ? { ...c, members: c.members.filter(id=>id!==userId), memberCount: c.memberCount-1 }
          : c
      )
    );
  };


  return (
    <DataContext.Provider value={{
      data,
      updateCommunities,
      updatePosts,
      updateComments,
      updateLinkFlairs,
      createCommunity,
      createPost,
      createComment,
      createLinkFlair,
      getHomePageLists,
      getCommunityPosts,
      joinCommunity,
      leaveCommunity
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useDataContext() {
  return useContext(DataContext);
}
