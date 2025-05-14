// src/components/dataContext.js
import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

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
        createdBy: {
          _id:         c.createdBy._id,
          displayName: c.createdBy.displayName,
        }
      }));
  
      const posts = postRes.data.map(p => ({
        ...p,
        postedDate: new Date(p.postedDate),
        createdBy: {
          _id:          p.createdBy._id,
          displayName:  p.createdBy.displayName,
        }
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

  const updateComment = async (id, changes) => {
    const { data: updated } = await axios.put(
      `http://localhost:8000/comments/${id}`,
      changes
    );
    setData(prev => ({
      ...prev,
      comments: prev.comments.map(c => c._id === id ? updated : c)
    }));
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
  const createCommunity = async ({ name, description, members, createdBy }) => {
    try {
      const { data: created } = await axios.post(
        'http://localhost:8000/communities',
        { name, description, members, createdBy }
      );
  
      created.startDate = new Date(created.startDate);
  
      setData(prev => ({
        ...prev,
        communities: [...prev.communities, created],
      }));
  
      return created;
    } catch (e){
      console.log(e);
      const data = e.response?.data;
      if (data.field === "name"){
        console.log("Error caught");
        const error = new Error(data.message);
        error.field = data.field;
        throw error;
      }
      throw e;
    }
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
        'http://localhost:8000/comments',
        commentInfo
      );
      if (!created._id) throw new Error("Server didn't return a new comment ID");

      created.commentedDate = new Date(created.commentedDate);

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

  const votePost = async (postId, type) => {
  try {
    const { data: { voteCount } } = await axios.post(
      `http://localhost:8000/posts/${postId}/vote`,
      { type }
    );
    // update just the count locally
    updatePosts(posts =>
      posts.map(p =>
        p._id === postId
          ? { ...p, voteCount }
          : p
      )
    );
    return voteCount;
  } catch (err) {
    console.error('Error voting post:', err);
    throw err;
  }
};

  return (
    <DataContext.Provider value={{
      data,
      updateCommunities,
      updatePosts,
      updateComments,
      updateComment, 
      updateLinkFlairs,
      createCommunity,
      createPost,
      createComment,
      createLinkFlair,
      votePost
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useDataContext() {
  return useContext(DataContext);
}
