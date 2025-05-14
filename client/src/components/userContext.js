import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
axios.defaults.withCredentials = true; 
axios.defaults.baseURL = 'http://localhost:8000';
/**
 * Shape of an authenticated user:
 * @typedef {Object} User
 * @property {string} _id           - MongoDB ObjectID string
 * @property {boolean} isAdmin      - whether the user has admin privileges
//  * @property {string} firstName    - user's first name
 * @property {string} lastName     - user's last name
 * @property {string} email        - user's account email
 * @property {string} displayName  - user's chosen display name
 * @property {string} passwordHash - bcrypt hash of the user's password
 * @property {number} reputation   - starting at 100 (regular) or 1000 (admin)
 * @property {string} createdAt    - ISO timestamp when account was created
 *
 * Or, for a guest:
 * @typedef {{ guest: true }} GuestUser
 *
 * Context value: { user: User | GuestUser | null, setUser: function }
 */

const UserContext = createContext({
  user: null,
  users: [],
  setUser: () => {},
});

/**
 * Provides user authentication state throughout the app.
 * `user === null`     => not chosen login/register/guest yet
 * `user.guest === true` => guest user
 * otherwise `user` is an authenticated User
 */
export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    axios
      .get('http://localhost:8000/auth/users')
      .then(res => setUsers(res.data))
      .catch(console.error);
  }, []);


  // Get all users (only used by admin to view all users)
    const fetchUsers = async () => {
        return axios
            .get('http://localhost:8000/auth/users')
            .then(res => {
            return res.data;
            });
    };

    // Delete user (admin only)
    const deleteUser = async (_id) => {
        await axios.delete(`http://localhost:8000/auth/users/${_id}`);
        setUsers(prev => prev.filter(u => u._id !== _id));
        // // if they were the active user, log them out
        // if (user && user._id === _id) {
        //   setUser(null);
        // }
    };



  // Login function
const login = async ({email, password}) => {
    try {
        const res = await axios.post('http://localhost:8000/auth/login', {email, password});
        setUser(res.data.user);
        // console.log("USER STATE IN LOGIN: ", user);
        console.log("USER RETURN FROM LOGIN: ", res.data.user);
        return res.data.user;
    } catch (err) {
        // if the server gave us { field, message } (401 cases), rewrap:
        console.log("Error in context login");
        const data = err.response?.data;
        if (data?.field && data?.message) {
          const e = new Error(data.message);
          e.field = data.field;
          throw e;
        }
        throw err;
    }
};

// Register function
const register = async (info) => {
    try {
      const res = await axios.post('http://localhost:8000/auth/register', info);
      setUsers(prev => [...prev, res.data.user]);
      return res.data.user;
    } catch (err) {
        console.log("Error in register");
        const data = err.response?.data;
        if (data?.field && data?.message) {
            // build an Error object that carries the `field`
            const e = new Error(data.message);
            e.field = data.field;
            console.log("ERROR OBJECT: ", e);
            console.log("ERROR FIELD: ", e.field);
            throw e;
        }
        throw err;
    }
};

  // Logout function
  const logout = () => {
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ 
            user,
            users, 
            setUser, 
            fetchUsers, 
            deleteUser, 
            login, 
            register, 
            logout  
        }}>
      {children}
    </UserContext.Provider>
  );
}

// a hook for consuming the context
export function useUserContext() {
  return useContext(UserContext);
}