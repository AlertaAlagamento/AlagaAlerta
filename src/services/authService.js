import { supabase } from '../config/supabase';
import { TABLES } from '../constants/tables';
import { normalizarCidade } from '../utils/storage';

export const authService = {
  cadastrar: async ({ nome, email, senha, cidade }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
    });
    if (error) throw error;
    if (!data.user)
      throw new Error('Cadastro criado, mas usuario nao disponivel.');
    const { error: dbError } = await supabase
      .from(TABLES.USUARIOS)
      .insert({
        id: data.user.id,
        nome,
        email,
        cidade: normalizarCidade(cidade),
      });
    if (dbError) throw dbError;
    return data.user;
  },
  login: async (email, senha) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: senha,
    });
    if (error) throw error;
    return data.user;
  },
  logout: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },
  usuarioAtual: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    return data?.user ?? null;
  },
  // Retorna funcao wrapper — mais seguro que retornar o metodo diretamente
  onAuthChange: callback => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      callback(session?.user ?? null);
    });
    return () => {
      data.subscription.unsubscribe();
    };
  },
};
