import { createMMKV } from 'react-native-mmkv';

export const storage = createMMKV({ id: 'alagaalerta.cache' });
export const sessionStorage = createMMKV({ id: 'alagaalerta.session' });