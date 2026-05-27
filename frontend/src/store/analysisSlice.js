import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

// ---------------------------------------------------------------------------
// Async Thunks
// ---------------------------------------------------------------------------
export const analyzeResume = createAsyncThunk(
  'analysis/analyzeResume',
  async (resumeId, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/api/analyze', { resumeId });
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Resume analysis failed.',
      );
    }
  },
);

export const matchJob = createAsyncThunk(
  'analysis/matchJob',
  async ({ resumeId, jobDescription }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/api/match-job', {
        resumeId,
        jobDescription,
      });
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Job matching failed.',
      );
    }
  },
);

export const fetchAnalysis = createAsyncThunk(
  'analysis/fetchAnalysis',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/api/analysis/${id}`);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to fetch analysis.',
      );
    }
  },
);

export const fetchDashboardStats = createAsyncThunk(
  'analysis/fetchDashboardStats',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/api/dashboard/stats');
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to fetch dashboard stats.',
      );
    }
  },
);

export const fetchChartData = createAsyncThunk(
  'analysis/fetchChartData',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/api/dashboard/charts');
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to fetch chart data.',
      );
    }
  },
);

// ---------------------------------------------------------------------------
// Slice
// ---------------------------------------------------------------------------
const initialState = {
  currentAnalysis: null,
  matchResult: null,
  dashboardStats: null,
  chartData: null,
  isLoading: false,
  error: null,
};

const analysisSlice = createSlice({
  name: 'analysis',
  initialState,
  reducers: {
    clearAnalysis(state) {
      state.currentAnalysis = null;
    },
    clearMatchResult(state) {
      state.matchResult = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ── Analyze Resume ────────────────────────────────────────────────
    builder
      .addCase(analyzeResume.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(analyzeResume.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentAnalysis = action.payload;
      })
      .addCase(analyzeResume.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    // ── Match Job ─────────────────────────────────────────────────────
    builder
      .addCase(matchJob.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(matchJob.fulfilled, (state, action) => {
        state.isLoading = false;
        state.matchResult = action.payload;
      })
      .addCase(matchJob.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    // ── Fetch Analysis ────────────────────────────────────────────────
    builder
      .addCase(fetchAnalysis.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAnalysis.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentAnalysis = action.payload;
      })
      .addCase(fetchAnalysis.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    // ── Dashboard Stats ───────────────────────────────────────────────
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.dashboardStats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    // ── Chart Data ────────────────────────────────────────────────────
    builder
      .addCase(fetchChartData.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchChartData.fulfilled, (state, action) => {
        state.isLoading = false;
        state.chartData = action.payload;
      })
      .addCase(fetchChartData.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAnalysis, clearMatchResult, clearError } =
  analysisSlice.actions;
export default analysisSlice.reducer;
