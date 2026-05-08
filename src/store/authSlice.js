import { createSlice } from '@reduxjs/toolkit';
const authSlice = createSlice({
  name: 'auth',
  initialState: { usuario: null, carregando: true },
  reducers: {
    restaurarSessao: (state, action) => {
      state.usuario = action.payload;
      state.carregando = false;
    },
  },
});
export const { restaurarSessao } = authSlice.actions;
export default authSlice.reducer;
