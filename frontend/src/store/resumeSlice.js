import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

// ---------------------------------------------------------------------------
// Async Thunks
// ---------------------------------------------------------------------------
export const uploadResume = createAsyncThunk(
  'resume/uploadResume',
  async (file, { dispatch, rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await api.post('/api/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total || 1),
          );
          dispatch(setUploadProgress(progress));
        },
      });

      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Resume upload failed.',
      );
    }
  },
);

export const fetchResumeHistory = createAsyncThunk(
  'resume/fetchResumeHistory',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/api/resume/history');
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to fetch resume history.',
      );
    }
  },
);

export const fetchResumeById = createAsyncThunk(
  'resume/fetchResumeById',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/api/resume/${id}`);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to fetch resume.',
      );
    }
  },
);

export const deleteResume = createAsyncThunk(
  'resume/deleteResume',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/api/resume/${id}`);
      return id; // Return the id so the reducer can remove it from the list
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to delete resume.',
      );
    }
  },
);

// ---------------------------------------------------------------------------
// Slice
// ---------------------------------------------------------------------------
const initialState = {
  resumes: [],
  currentResume: null,
  uploadProgress: 0,
  isLoading: false,
  error: null,
};

const resumeSlice = createSlice({
  name: 'resume',
  initialState,
  reducers: {
    setUploadProgress(state, action) {
      state.uploadProgress = action.payload;
    },
    clearCurrentResume(state) {
      state.currentResume = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ── Upload Resume ─────────────────────────────────────────────────
    builder
      .addCase(uploadResume.pending, (state) => {
        state.isLoading = true;
        state.uploadProgress = 0;
        state.error = null;
      })
      .addCase(uploadResume.fulfilled, (state, action) => {
        state.isLoading = false;
        state.uploadProgress = 100;
        state.currentResume = action.payload;
        state.resumes.unshift(action.payload);
      })
      .addCase(uploadResume.rejected, (state, action) => {
        state.isLoading = false;
        state.uploadProgress = 0;
        state.error = action.payload;
      });

    // ── Fetch Resume History ──────────────────────────────────────────
    builder
      .addCase(fetchResumeHistory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchResumeHistory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.resumes = action.payload;
      })
      .addCase(fetchResumeHistory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    // ── Fetch Resume By ID ────────────────────────────────────────────
    builder
      .addCase(fetchResumeById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchResumeById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentResume = action.payload;
      })
      .addCase(fetchResumeById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    // ── Delete Resume ─────────────────────────────────────────────────
    builder
      .addCase(deleteResume.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteResume.fulfilled, (state, action) => {
        state.isLoading = false;
        state.resumes = state.resumes.filter((r) => r._id !== action.payload);
        if (state.currentResume?._id === action.payload) {
          state.currentResume = null;
        }
      })
      .addCase(deleteResume.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setUploadProgress, clearCurrentResume, clearError } =
  resumeSlice.actions;
export default resumeSlice.reducer;
