import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import alertsReducer from './alertsSlice';
const store = configureStore({
  reducer: { auth: authReducer, alerts: alertsReducer },
});
export default store;
