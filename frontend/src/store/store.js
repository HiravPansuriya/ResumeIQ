import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import resumeReducer from './resumeSlice';
import analysisReducer from './analysisSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    resume: resumeReducer,
    analysis: analysisReducer,
  },
  devTools: import.meta.env.DEV,
});

export default store;
