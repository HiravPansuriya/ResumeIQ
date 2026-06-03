import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

// ---------------------------------------------------------------------------
// Helpers – read persisted auth from localStorage
// ---------------------------------------------------------------------------
const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const payloadBase64Url = token.split('.')[1];
    const payloadBase64 = payloadBase64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(payloadBase64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    );
    const decodedPayload = JSON.parse(jsonPayload);
    const exp = decodedPayload.exp;
    if (!exp) return false;
    // Date.now() is in ms, exp is in seconds
    return Date.now() >= exp * 1000;
  } catch (e) {
    return true;
  }
};

let storedToken = localStorage.getItem('token');
if (isTokenExpired(storedToken)) {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  storedToken = null;
}

const storedUser = (() => {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
})();

// ---------------------------------------------------------------------------
// Async Thunks
// ---------------------------------------------------------------------------
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/api/auth/login', { email, password });
      // Backend returns { token, name, email, provider, createdAt } — construct user object
      const user = { name: data.name, email: data.email, provider: data.provider, createdAt: data.createdAt };
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(user));
      return { token: data.token, user };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Login failed. Please try again.',
      );
    }
  },
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/api/auth/register', {
        name,
        email,
        password,
      });
      // Backend returns { token, name, email, provider, createdAt } — construct user object
      const user = { name: data.name, email: data.email, provider: data.provider, createdAt: data.createdAt };
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(user));
      return { token: data.token, user };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Registration failed. Please try again.',
      );
    }
  },
);

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      // Swallow – we clear local state regardless
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },
);

// ---------------------------------------------------------------------------
// Slice
// ---------------------------------------------------------------------------
const initialState = {
  user: storedUser ?? null,
  token: storedToken ?? null,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      const { token, user } = action.payload;
      state.token = token;
      state.user = user;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ── Login ──────────────────────────────────────────────────────────
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    // ── Register ──────────────────────────────────────────────────────
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    // ── Logout ────────────────────────────────────────────────────────
    builder
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state) => {
        // Clear local state even on server error
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.error = null;
      });
  },
});

export const { setCredentials, clearError } = authSlice.actions;
export default authSlice.reducer;
