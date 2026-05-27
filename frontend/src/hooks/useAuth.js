/**
 * useAuth — Custom Authentication Hook
 * =====================================
 * Bridges Redux auth state with component-level access.
 *
 * Usage:
 *   const { user, token, isAuthenticated, login, logout, isLoading, error } = useAuth();
 *
 * This hook reads from the `authSlice` at `state.auth` and dispatches
 * the slice's action creators / async thunks for login and logout.
 */

import { useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setCredentials } from '../store/authSlice';
import { logoutUser } from '../store/authSlice';

/**
 * Custom hook for authentication state management.
 * Reads from Redux auth slice and provides login/logout helpers.
 */
export function useAuth() {
  const dispatch = useDispatch();

  // ── Read from Redux store ─────────────────────────────────
  const user = useSelector((state) => state.auth?.user ?? null);
  const token = useSelector((state) => state.auth?.token ?? null);
  const isLoading = useSelector((state) => state.auth?.isLoading ?? false);
  const error = useSelector((state) => state.auth?.error ?? null);

  const isAuthenticated = Boolean(token);

  // ── Login — set credentials in Redux + localStorage ───────
  const login = useCallback(
    (jwtToken, userData) => {
      dispatch(setCredentials({ token: jwtToken, user: userData }));
    },
    [dispatch]
  );

  // ── Logout — async thunk clears server session + local state
  const logout = useCallback(() => {
    dispatch(logoutUser());
  }, [dispatch]);

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
  };
}

export default useAuth;
