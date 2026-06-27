import { createSlice } from "@reduxjs/toolkit";

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    admin: null,
  },
  reducers: {
    setAdminUser(state, action) {
      state.admin = action.payload;
    },
    clearAdminUser(state) {
      state.admin = null;
    },
  },
});

export const { setAdminUser, clearAdminUser } = adminSlice.actions;
export default adminSlice.reducer;
