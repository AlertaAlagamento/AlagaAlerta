import messaging from '@react-native-firebase/messaging';
import { PermissionsAndroid, Platform, Alert } from 'react-native';
import { supabase } from '../config/supabase';
import { TABLES } from '../constants/tables';

const salvarToken = async token => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !token) return;
  await supabase
    .from(TABLES.USUARIOS)
    .update({ fcm_token: token })
    .eq('id', user.id);
};

let _tokenRefreshUnsubscribe = null;

export const notificationService = {
  inicializar: async () => {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const permissao =
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS ||
        'android.permission.POST_NOTIFICATIONS';
      const status = await PermissionsAndroid.request(permissao);
      if (status !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert(
          'Notificacoes',
          'Ative para receber alertas de alagamento.',
        );
        return;
      }
    }
    await messaging().registerDeviceForRemoteMessages();
    const token = await messaging().getToken();
    await salvarToken(token);
    if (!_tokenRefreshUnsubscribe) {
      _tokenRefreshUnsubscribe = messaging().onTokenRefresh(salvarToken);
    }
  },
  escutarEmPrimeiroPlano: callback => {
    return messaging().onMessage(async msg => callback(msg));
  },
};
