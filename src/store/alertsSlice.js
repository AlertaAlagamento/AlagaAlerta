import { createSlice } from '@reduxjs/toolkit';
import { PAGINA_SIZE } from '../constants/tables';

const alertsSlice = createSlice({
  name: 'alerts',
  initialState: { 
    lista: [], 
    pagina: 0, 
    temMais: true, 
    carregando: false, 
    estadoFiltro: null, 
    cidadeFiltro: null 
  },
  reducers: {
    setAlertas: (state, action) => {
      state.lista = action.payload.filter((alerta, index, self) =>
        index === self.findIndex((t) => t.id === alerta.id)
      );
      state.pagina = 1;
      state.temMais = action.payload.length === PAGINA_SIZE;
      state.carregando = false;
    },
    adicionarPagina: (state, action) => {
      const listaCombinada = [...state.lista, ...action.payload];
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
    setFiltroRegiao: (state, action) => {
      state.estadoFiltro = action.payload.estado;
      state.cidadeFiltro = action.payload.cidade;
    },

    adicionarNovoAlerta: (state, action) => {
      state.lista = [action.payload, ...state.lista];
    },

    removerAlerta: (state, action) => {
      state.lista = state.lista.filter(alerta => alerta.id !== action.payload);
    },

    resetarAlertas: state => {
      state.lista = [];
      state.pagina = 0;
      state.temMais = true;
      state.carregando = false;
    },
  },
});

export const { setAlertas, adicionarPagina, setCarregando, setFiltroRegiao, resetarAlertas, removerAlerta, adicionarNovoAlerta } = alertsSlice.actions;
export default alertsSlice.reducer;