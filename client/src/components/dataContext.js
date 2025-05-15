// src/components/dataContext.js
import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
axios.defaults.baseURL = 'http://localhost:8000';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [data, setData] = useState({
    communities: [],
    posts: [],
    comments: [],
    linkFlairs: []
  });

  //Fetch all dataContext collections from server
  const fetchAll = async () => {
    try {
      const [ comRes, postRes, comtRes, flairRes ] = await Promise.all([
        axios.get("http://localhost:8000/communities"),
        axios.get("http://localhost:8000/posts"),
        axios.get("http://localhost:8000/comments"),
        axios.get("http://localhost:8000/linkflairs"),
      ]);

      setData({
        communities: comRes.data.map(c => ({
          ...c,
          startDate:  new Date(c.startDate),
          createdBy: {
            _id:         c.createdBy._id,
            displayName: c.createdBy.displayName
          }
        })),
        posts: postRes.data.map(p => ({
          ...p,
          postedDate: new Date(p.postedDate),
          createdBy: {
            _id:         p.createdBy._id,
            displayName: p.createdBy.displayName
          }
        })),
        comments: comtRes.data.map(c => ({
          ...c,
          commentedDate: new Date(c.commentedDate),
          createdBy: {
            _id:         c.createdBy._id,
            displayName: c.createdBy.displayName
          }
        })),
        linkFlairs: flairRes.data
      });
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  // Fetch all collections on mount
  useEffect(() => {
    async function load() {
      const result = await fetchAll();
    }
    load();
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

  const updateCommunity = async (id, changes) => {
    const { data: updated } = await axios.put(
      `http://localhost:8000/communities/${id}`,
      changes
    );
    setData(prev => ({
      ...prev,
      communities: prev.communities.map(c =>
        c._id === id ? updated : c
      )
    }));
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
    } catch (e) {
      // pull out the server’s { field, message } payload
      const payload = e.response?.data;
      if (payload?.field && payload?.message) {
        const err = new Error(payload.message);
        err.field = payload.field;
        throw err;
      }
      // otherwise just rethrow
      throw e;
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






  const deleteCommunity = async (id) => {
    await axios.delete(`http://localhost:8000/communities/${id}`);
    await fetchAll();
  };

  // DELETE a single post
  const deletePost = async (id) => {
    await axios.delete(`http://localhost:8000/posts/${id}`);
    await fetchAll();
  };

  // DELETE a single comment
  const deleteComment = async (id) => {
    await axios.delete(`http://localhost:8000/comments/${id}`);
    await fetchAll();
  };

  const votePost = async (postId, type) => {
    try {
      const { data } = await axios.post(
        `/posts/${postId}/vote`,
        { type }
      );
      // data.voteCount
      updatePosts(posts =>
        posts.map(p =>
          p._id === postId
            ? { ...p, voteCount: data.voteCount }
            : p
        )
      );
      return data.voteCount;
    } catch (err) {
      console.error('Error voting post:', err);
      throw err;
    }
  };
  // === END ADD ===
  
  const voteComment = async (commentId, type) => {
    try {
      const { data } = await axios.post(
        `/comments/${commentId}/vote`,  // proxy or full URL as you have it
        { type }
      );
      // data.voteCount
      updateComments(comments =>
        comments.map(c =>
          c._id === commentId
            ? { ...c, voteCount: data.voteCount }
            : c
        )
      );
      return data.voteCount;
    } catch (err) {
      console.error('Error voting comment:', err);
      throw err;
    }
  };


  return (
    <DataContext.Provider value={{
      data,
      fetchAll, 
      updateCommunities,
      updateCommunity, 
      updatePosts,
      updateComments,
      updateComment, 
      updateLinkFlairs,
      createCommunity,
      createPost,
      createComment,
      createLinkFlair,
      deleteCommunity, 
      deletePost,
      deleteComment,
      votePost,
      voteComment
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useDataContext() {
  return useContext(DataContext);
}
