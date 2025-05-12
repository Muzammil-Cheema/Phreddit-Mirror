import { createContext, useContext, useState } from 'react';
import axios from 'axios';

/**
 * Shape of an authenticated user:
 * @typedef {Object} User
 * @property {string} _id           - MongoDB ObjectID string
 * @property {boolean} isAdmin      - whether the user has admin privileges
 * @property {string} firstName    - user's first name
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

  // Login function
  const login = async (email, password) => {
    const res = await axios.post('http://localhost:8000/auth/login', { email, password });
    setUser(res.data.user);
    return res.data.user;
  };

  // Register function
//   const register = async ({ firstName, lastName, email, displayName, password }) => {
//     try{
//         const res = await axios.post('http://localhost:8000/auth/register', {
//             firstName, lastName, email, displayName, password
//         });
//         setUser(res.data.user);
//         return res.data.user;
//     }
//     catch(err){
//         if (err.response?.data) {
//             const { field, message } = err.response.data;
//             const error = new Error(message || 'Registration failed');
//             if (field) error.field = field;
//             throw error;
//         }
//         throw err;
//     }
// };

const register = async (info) => {
    try {
      const res = await axios.post('http://localhost:8000/auth/register', info);
      setUser(res.data.user);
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
  const logout = async () => {
    await axios.post('http://localhost:8000/auth/logout');
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, setUser, login, register, logout,  }}>
      {children}
    </UserContext.Provider>
  );
}

// a hook for consuming the context
export function useUserContext() {
  return useContext(UserContext);
}