import { storage, sessionStorage } from '../config/mmkv';
import { PAGINA_SIZE } from '../constants/tables';

// Normaliza cidade para comparacao consistente
// "Sao Paulo", "SAO PAULO", "sao paulo" -> "sao paulo"
export const normalizarCidade = cidade =>
  String(cidade ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export const mmkvStorage = {

  salvarPagina: (pagina, alertas) => {
    storage.set(`alertas:pagina:${pagina}`, JSON.stringify(alertas));
  },
  buscarPagina: pagina => {
    const dados = storage.getString(`alertas:pagina:${pagina}`);
    return dados ? JSON.parse(dados) : [];
  },
  limparAlertas: () => {
    const keys = storage.getAllKeys().filter(k => k.startsWith('alertas:'));
    keys.forEach(k => storage.remove(k));
  },

  // Sessao do usuario
  salvarUsuario: usuario => {
    if (!usuario) {
      sessionStorage.remove('usuario');
      return;
    }
    sessionStorage.set('usuario', JSON.stringify(usuario));
  },
  buscarUsuario: () => {
    const d = sessionStorage.getString('usuario');
    return d ? JSON.parse(d) : null;
  },
  limparSessao: () => {
    // Limpa apenas dados extras do app
    // supabase.auth.signOut() limpa as chaves de sessao do Supabase
    sessionStorage.remove('usuario');
  },
};
