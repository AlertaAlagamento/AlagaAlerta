import React, { Component } from 'react';
import { connect } from 'react-redux';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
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
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      );
    return usuario ? <AppNavigator /> : <AuthNavigator />;
  }
}
const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

const mapStateToProps = state => ({
  usuario: state.auth.usuario,
  carregando: state.auth.carregando,
});
export default connect(mapStateToProps, { restaurarSessao })(RootNavigator);
