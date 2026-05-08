import React, { Component } from 'react';
import { connect } from 'react-redux';
import { ActivityIndicator, View } from 'react-native';
import AuthNavigator from './AuthNavigator';
import AppNavigator from './AppNavigator';
import { restaurarSessao } from '../store/authSlice';
import { authService } from '../services/authService';
import { mmkvStorage } from '../utils/storage';
import { COLORS } from '../constants/theme';

class RootNavigator extends Component {
  async componentDidMount() {
    // PASSO 1: restaura sessao do MMKV imediatamente (funciona offline)
    const usuarioCache = mmkvStorage.buscarUsuario();
    if (usuarioCache) this.props.restaurarSessao(usuarioCache);

    // PASSO 2: valida sessao com o Supabase
    try {
      const usuario = await authService.usuarioAtual();
      this.props.restaurarSessao(usuario);
      mmkvStorage.salvarUsuario(usuario);
    } catch (e) {
      // Sem internet: usa o cache do MMKV carregado no passo 1
      if (!usuarioCache) this.props.restaurarSessao(null);
    }

    // PASSO 3: listener para mudancas de auth em tempo real
    this.unsubscribe = authService.onAuthChange(usuarioAtualizado => {
      this.props.restaurarSessao(usuarioAtualizado);
      mmkvStorage.salvarUsuario(usuarioAtualizado);
    });
  }
  componentWillUnmount() {
    if (this.unsubscribe) this.unsubscribe();
  }
  render() {
    const { usuario, carregando } = this.props;
    if (carregando)
      return (
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      );
    return usuario ? <AppNavigator /> : <AuthNavigator />;
  }
}
const mapStateToProps = s => ({
  usuario: s.auth.usuario,
  carregando: s.auth.carregando,
});
export default connect(mapStateToProps, { restaurarSessao })(RootNavigator);
