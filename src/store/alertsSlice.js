import { createSlice } from '@reduxjs/toolkit';
import { PAGINA_SIZE } from '../constants/tables';

const alertsSlice = createSlice({
  name: 'alerts',
  initialState: { lista: [], pagina: 0, temMais: true, carregando: false },
  reducers: {
    setAlertas: (state, action) => {
      // Limpa possíveis duplicados vindos do primeiro carregamento
      state.lista = action.payload.filter((alerta, index, self) =>
        index === self.findIndex((t) => t.id === alerta.id)
      );
      state.pagina = 1;
      state.temMais = action.payload.length === PAGINA_SIZE;
      state.carregando = false;
    },
    adicionarPagina: (state, action) => {
      // Junta a lista atual com a nova página
      const listaCombinada = [...state.lista, ...action.payload];
      
      // Filtra para manter apenas IDs únicos
      state.lista = listaCombinada.filter((alerta, index, self) =>
        index === self.findIndex((t) => t.id === alerta.id)
      );
      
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
