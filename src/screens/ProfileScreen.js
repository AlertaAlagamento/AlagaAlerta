import React, { Component } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { connect } from 'react-redux';
import { authService } from '../services/authService';
import { mmkvStorage } from '../utils/storage';
import { resetarAlertas } from '../store/alertsSlice';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

class ProfileScreen extends Component {
  constructor(props) {
    super(props);
    this.state = { saindo: false };
  }

  sair = async () => {
    Alert.alert('Sair', 'Deseja encerrar a sessao?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          this.setState({ saindo: true });
          try {
            await authService.logout();
            mmkvStorage.limparAlertas();
            mmkvStorage.limparSessao();
            this.props.resetarAlertas();
          } catch (e) {
            Alert.alert('Erro', e.message || 'Nao foi possivel sair.');
            this.setState({ saindo: false });
          }
        },
      },
    ]);
  };

  render() {
    const { usuario } = this.props;
    const { saindo } = this.state;
    const inicial = usuario?.email?.charAt(0).toUpperCase() || '?';

    return (
      <View style={s.container}>
        <View style={s.card}>
          <View style={s.avatar}>
            <Text style={s.avatarTxt}>{inicial}</Text>
          </View>
          <Text style={s.nome}>
            {usuario?.user_metadata?.nome || 'Usuario'}
          </Text>
          <Text style={s.email}>{usuario?.email}</Text>
          <View style={s.separador} />
          <View style={s.infoLinha}>
            <Text style={s.infoRotulo}>Email</Text>
            <Text style={s.infoValor}>{usuario?.email}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={[s.botaoSair, saindo && s.desabilitado]}
          onPress={this.sair}
          disabled={saindo}
        >
          {saindo ? (
            <ActivityIndicator color={COLORS.danger} />
          ) : (
            <Text style={s.botaoSairTxt}>Sair da conta</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.large,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  avatarTxt: {
    fontSize: FONTS.display,
    fontWeight: 'bold',
    color: COLORS.textInverse,
  },
  nome: {
    fontSize: FONTS.title,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  email: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  separador: {
    width: '100%',
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.lg,
  },
  infoLinha: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoRotulo: { fontSize: FONTS.body, color: COLORS.textSecondary },
  infoValor: { fontSize: FONTS.body, color: COLORS.textPrimary },
  botaoSair: {
    marginTop: SPACING.lg,
    borderWidth: 2,
    borderColor: COLORS.danger,
    padding: SPACING.md,
    borderRadius: RADIUS.medium,
    alignItems: 'center',
  },
  desabilitado: { opacity: 0.6 },
  botaoSairTxt: {
    color: COLORS.danger,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
});

const mapStateToProps = state => ({ usuario: state.auth.usuario });
const mapDispatchToProps = { resetarAlertas };
export default connect(mapStateToProps, mapDispatchToProps)(ProfileScreen);
