import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
    loggedInUser: null,
    status: 'idle',
    userChecked: false,
}

export const checkAuthAsync = createAsyncThunk(
  'auth/checkAuth',
  async (_, { rejectWithValue }) => {
    try {
      // Get token from user object in localStorage
      const userString = localStorage.getItem('user');
      let token = null;
      if (userString) {
        try {
          const userObj = JSON.parse(userString);
          token = userObj.token;
        } catch (e) {
          token = null;
        }
      }
      if (!token) throw new Error("Token is missing");

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/user/check-auth`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );
      return response.data;
    } catch (error) {
      // Clear invalid user data from localStorage
      localStorage.removeItem('user');
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);


export const checkAdminAuthAsync = createAsyncThunk(
  'auth/checkAdminAuth',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/check-auth`, {}, { withCredentials: true });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Updated to merge profile data with existing authUser data
// Prevents overwriting authenticated user in Redux

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setLoggedInUser: (state, action) => {
            const user = action.payload;
            state.loggedInUser = { ...state.loggedInUser, ...user, _id: user._id || user.id }; // Ensure _id is set
        },
        clearLoggedInUser: (state) => {
            state.loggedInUser = null;
        },
        clearAdminUser: (state) => {
            if (state.loggedInUser && state.loggedInUser.role === 'admin') {
                state.loggedInUser = null;
            }
        },
        setAdminUser: (state, action) => {
            state.loggedInUser = { ...state.loggedInUser, ...action.payload, role: 'admin' }; // Merge admin data
        },
        setUserChecked: (state, action) => {
            state.userChecked = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
        .addCase(checkAuthAsync.pending, (state) => {
          state.status = 'loading';
        })
        .addCase(checkAuthAsync.fulfilled, (state, action) => {
          state.status = 'idle';
          const user = action.payload.role === 'user' ? action.payload.user : action.payload.vendor;
          state.loggedInUser = { ...state.loggedInUser, ...user, _id: user._id || user.id }; // Ensure _id is set
          state.userChecked = true;
        })
        .addCase(checkAuthAsync.rejected, (state, action) => {
          state.status = 'idle';
          state.userChecked = true;
        })
    }
})

export const selectLoggedInUser = (state) => state.auth.loggedInUser;
export const selectUserChecked = (state) => state.auth.userChecked;
export const selectAdminUser = (state) => {
    const user = state.auth.loggedInUser;
    return user && user.role === 'admin' ? user : null;
};
export const { setLoggedInUser, clearLoggedInUser, clearAdminUser, setAdminUser, setUserChecked } = authSlice.actions;

export default authSlice.reducer;