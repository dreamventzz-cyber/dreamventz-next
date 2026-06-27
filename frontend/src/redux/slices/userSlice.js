import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "user",
  initialState: {
    user: null,
  },
  reducers: {
    setLoggedInUser(state, action) {
      state.user = action.payload;
    },
    clearLoggedInUser(state) {
      state.user = null;
    },
  },
});

export const { setLoggedInUser, clearLoggedInUser } = userSlice.actions;
export default userSlice.reducer;
