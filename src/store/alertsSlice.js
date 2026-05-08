import { createSlice } from '@reduxjs/toolkit';
import { PAGINA_SIZE } from '../constants/tables';

const alertsSlice = createSlice({
  name: 'alerts',
  initialState: { lista: [], pagina: 0, temMais: true, carregando: false },
  reducers: {
    setAlertas: (state, action) => {
      state.lista = action.payload;
      state.pagina = 1;
      state.temMais = action.payload.length === PAGINA_SIZE;
      state.carregando = false;
    },
    adicionarPagina: (state, action) => {
      state.lista = [...state.lista, ...action.payload];
      state.pagina += 1;
      state.temMais = action.payload.length === PAGINA_SIZE;
      state.carregando = false;
    },
    setCarregando: (state, action) => {
      state.carregando = action.payload;
    },
    resetarAlertas: state => {
      state.lista = [];
      state.pagina = 0;
      state.temMais = true;
      state.carregando = false;
    },
  },
});
export const { setAlertas, adicionarPagina, setCarregando, resetarAlertas } =
  alertsSlice.actions;
export default alertsSlice.reducer;
