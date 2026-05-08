export const validators = {
  obrigatorio: valor => Boolean(String(valor ?? '').trim()),
  email: valor => /\S+@\S+\.\S+/.test(String(valor ?? '').trim()),
  senha: valor => String(valor ?? '').length >= 6,
  nivel: valor => ['baixo', 'medio', 'alto'].includes(valor),
};
