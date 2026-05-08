import { supabase } from '../config/supabase';
import { TABLES, PAGINA_SIZE } from '../constants/tables';

export const alertService = {
  listarPagina: async (pagina = 0) => {
    const from = pagina * PAGINA_SIZE;
    const to = from + PAGINA_SIZE - 1;
    const { data, error } = await supabase
      .from(TABLES.ALERTAS)
      .select('*')
      .eq('ativo', true)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false }) // ordenacao dupla para consistencia
      .range(from, to);
    if (error) throw error;
    return {
      alertas: data ?? [],
      temMais: (data ?? []).length === PAGINA_SIZE,
    };
  },

  buscarPorId: async id => {
    const { data, error } = await supabase
      .from(TABLES.ALERTAS)
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  // Retorna funcao de cancelamento — chame em componentWillUnmount
  escutar: callback => {
    const channel = supabase
      .channel('alertas-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLES.ALERTAS },
        payload => callback(payload),
      )
      .subscribe();
    return () => supabase.removeChannel(channel);
  },

  criar: async dados => {
    const { data, error } = await supabase
      .from(TABLES.ALERTAS)
      .insert({ ...dados, ativo: true })
      .select('id')
      .single();
    if (error) throw error;
    return data.id;
  },

  encerrar: async id => {
    const { error } = await supabase
      .from(TABLES.ALERTAS)
      .update({ ativo: false, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },
};
