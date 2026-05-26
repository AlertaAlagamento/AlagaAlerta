import { supabase } from '../config/supabase';
import { TABLES, PAGINA_SIZE } from '../constants/tables';

export const alertService = {
  listarPagina: async (pagina = 0, estadoFiltro = null, cidadeFiltro = null) => {
    const from = pagina * PAGINA_SIZE;
    const to = from + PAGINA_SIZE - 1;
    
    let query = supabase
      .from(TABLES.ALERTAS)
      .select('*')
      .eq('ativo', true)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, to);

    // Filtros com ilike para ignorar letras maiúsculas/minúsculas e trim() para remover espaços extras
    if (estadoFiltro) {
      query = query.ilike('estado', `%${estadoFiltro.trim()}%`);
    }
    
    if (cidadeFiltro) {
      query = query.ilike('cidade', `%${cidadeFiltro.trim()}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    
    return {
      alertas: data ?? [],
      temMais: (data ?? []).length === PAGINA_SIZE,
    };
  },

  buscarPorId: async id => {
    const { data, error } = await supabase.from(TABLES.ALERTAS).select('*').eq('id', id).single();
    if (error) throw error;
    return data;
  },

  escutar: callback => {
    const channel = supabase
      .channel('alertas-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: TABLES.ALERTAS }, payload => callback(payload))
      .subscribe();
    return () => supabase.removeChannel(channel);
  },

  criar: async dados => {
    const { data, error } = await supabase
      .from(TABLES.ALERTAS)
      .insert({ ...dados, ativo: true })
      .select() // Mudamos aqui: vazio significa "traga tudo" (*)
      .single();
      
    if (error) throw error;
    return data; // Mudamos aqui: retornamos o objeto inteiro, e não só o ID
  },

  encerrar: async id => {
    const { error } = await supabase.from(TABLES.ALERTAS).update({ ativo: false, updated_at: new Date().toISOString() }).eq('id', id);
    if (error) throw error;
  },
};
