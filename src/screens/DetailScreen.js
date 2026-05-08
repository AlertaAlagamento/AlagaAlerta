import React, { Component } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { connect } from 'react-redux';
import { alertService } from '../services/alertService';
import { authService } from '../services/authService';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

const NIVEL = {
  alto: { cor: COLORS.danger, label: 'ALTO' },
  medio: { cor: COLORS.warning, label: 'MEDIO' },
  baixo: { cor: COLORS.success, label: 'BAIXO' },
};

class DetailScreen extends Component {
  constructor(props) {
    super(props);
    this.state = { usuarioAtualId: null, encerrando: false };
  }

  async componentDidMount() {
    const usuario = await authService.usuarioAtual();
    if (usuario) this.setState({ usuarioAtualId: usuario.id });
  }

  encerrar = async () => {
    const alerta = this.props.route.params?.alerta;
    Alert.alert('Encerrar alerta', 'Confirma o encerramento deste alerta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Encerrar',
        style: 'destructive',
        onPress: async () => {
          this.setState({ encerrando: true });
          try {
            await alertService.encerrar(alerta.id);
            Alert.alert('Sucesso', 'Alerta encerrado.', [
              { text: 'OK', onPress: () => this.props.navigation.goBack() },
            ]);
          } catch (e) {
            Alert.alert('Erro', e.message || 'Nao foi possivel encerrar.');
            this.setState({ encerrando: false });
          }
        },
      },
    ]);
  };

  render() {
    const alerta = this.props.route.params?.alerta;
    const { usuarioAtualId, encerrando } = this.state;

    if (!alerta) {
      return (
        <View style={s.center}>
          <Text style={s.erro}>Alerta nao encontrado.</Text>
        </View>
      );
    }

    const cfg = NIVEL[alerta.nivel] || NIVEL.baixo;
    const eCriador = usuarioAtualId === alerta.criador_id;

    return (
      <ScrollView style={s.container}>
        {alerta.foto_url ? (
          <Image source={{ uri: alerta.foto_url }} style={s.foto} />
        ) : (
          <View style={s.semFoto}>
            <Text style={s.semFotoTxt}>Sem foto</Text>
          </View>
        )}
        <View style={s.conteudo}>
          <View style={s.linha}>
            <Text style={s.titulo}>{alerta.titulo}</Text>
            <View style={[s.badge, { backgroundColor: cfg.cor }]}>
              <Text style={s.badgeTxt}>{cfg.label}</Text>
            </View>
          </View>
          <Text style={s.rotulo}>Descricao</Text>
          <Text style={s.valor}>{alerta.descricao}</Text>
          <Text style={s.rotulo}>Endereco</Text>
          <Text style={s.valor}>{alerta.endereco}</Text>
          <Text style={s.rotulo}>Cidade</Text>
          <Text style={s.valor}>{alerta.cidade}</Text>
          <Text style={s.rotulo}>Reportado por</Text>
          <Text style={s.valor}>{alerta.criador_nome}</Text>
          {eCriador && (
            <TouchableOpacity
              style={[s.botaoEncerrar, encerrando && s.desabilitado]}
              onPress={this.encerrar}
              disabled={encerrando}
            >
              {encerrando ? (
                <ActivityIndicator color={COLORS.textInverse} />
              ) : (
                <Text style={s.botaoEncerrarTxt}>Encerrar Alerta</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    );
  }
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  foto: { width: '100%', height: 220 },
  semFoto: {
    width: '100%',
    height: 120,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  semFotoTxt: { color: COLORS.textSecondary },
  conteudo: { padding: SPACING.md },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  titulo: {
    flex: 1,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    marginLeft: SPACING.sm,
  },
  badgeTxt: {
    color: COLORS.textInverse,
    fontSize: FONTS.caption,
    fontWeight: 'bold',
  },
  rotulo: {
    fontSize: FONTS.caption,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  valor: { fontSize: FONTS.body, color: COLORS.textPrimary },
  botaoEncerrar: {
    backgroundColor: COLORS.danger,
    padding: SPACING.md,
    borderRadius: RADIUS.medium,
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  desabilitado: { opacity: 0.6 },
  botaoEncerrarTxt: {
    color: COLORS.textInverse,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  erro: { color: COLORS.textSecondary },
});

export default connect()(DetailScreen);
