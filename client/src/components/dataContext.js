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
      }));
      const rawPosts = Array.isArray(postRes.data) ? postRes.data : [];
      const posts = rawPosts.map(p => ({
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

const votePost = async (postId, type) => {
    try {
      const { data: { voteCount } } = await axios.post(
        `http://localhost:8000/posts/${postId}/vote`,
        { type },
        { withCredentials: true }
      );
      updatePosts(posts =>
        posts.map(p =>
          p._id === postId ? { ...p, voteCount } : p
        )
      );
      return voteCount;
    } catch (err) {
      console.error('Error voting post:', err);
      throw err;
    }
  };

  /**
   * Vote on a comment. type = 'upvote' | 'downvote'
   * Updates backend and local state.voteCount
   */
  const voteComment = async (commentId, type) => {
    try {
      const { data: { voteCount } } = await axios.post(
        `http://localhost:8000/comments/${commentId}/vote`,
        { type },
        { withCredentials: true }
      );
      updateComments(comments =>
        comments.map(c =>
          c._id === commentId ? { ...c, voteCount } : c
        )
      );
      return voteCount;
    } catch (err) {
      console.error('Error voting comment:', err);
      throw err;
    }
  };
  // in dataContext (or wherever)
const getAllPosts = () =>
  axios.get('http://localhost:8000/posts').then(r => r.data);

const getAllCommunities = () =>
  axios.get('http://localhost:8000/communities').then(r => r.data);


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
