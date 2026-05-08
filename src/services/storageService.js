import { supabase } from '../config/supabase';
import { BUCKETS } from '../constants/tables';

export const storageService = {
  uploadFoto: async uriLocal => {
    if (!uriLocal) throw new Error('URI da imagem nao informada');
    const response = await fetch(uriLocal);
    const arrayBuffer = await response.arrayBuffer();
    const extensao = uriLocal.split('.').pop() || 'jpg';
    const caminho = `alertas/${Date.now()}.${extensao}`;
    const { data, error } = await supabase.storage
      .from(BUCKETS.FOTOS)
      .upload(caminho, arrayBuffer, {
        contentType: `image/${extensao}`,
        upsert: false,
      });
    if (error) throw error;
    const { data: urlData } = supabase.storage
      .from(BUCKETS.FOTOS)
      .getPublicUrl(data.path);
    return urlData.publicUrl;
  },
};
