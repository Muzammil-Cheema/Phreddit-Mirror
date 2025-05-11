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
 * otherwise `user` is an authenticated User object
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
  const register = async ({ firstName, lastName, email, displayName, password }) => {
  const res = await axios.post('http://localhost:8000/auth/register', {
    firstName, lastName, email, displayName, password
  });
  setUser(res.data.user);
  return res.data.user;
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