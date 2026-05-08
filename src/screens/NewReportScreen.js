import React, { Component } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { connect } from 'react-redux';
import { launchImageLibrary } from 'react-native-image-picker';
import { alertService } from '../services/alertService';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import { validators } from '../utils/validators';
import { normalizarCidade } from '../utils/storage';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

class NewReportScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      titulo: '',
      descricao: '',
      endereco: '',
      cidade: '',
      nivel: 'medio',
      fotoUri: null,
      enviando: false,
    };
  }

  escolherFoto = () => {
    launchImageLibrary({ mediaType: 'photo', quality: 0.7 }, response => {
      if (response.didCancel || response.errorCode) return;
      const asset = response.assets?.[0];
      if (asset?.uri) this.setState({ fotoUri: asset.uri });
    });
  };

  enviar = async () => {
    const { titulo, descricao, endereco, cidade, nivel, fotoUri } = this.state;
    if (!validators.obrigatorio(titulo)) {
      Alert.alert('Campo obrigatorio', 'Informe o titulo.');
      return;
    }
    if (!validators.obrigatorio(descricao)) {
      Alert.alert('Campo obrigatorio', 'Informe a descricao.');
      return;
    }
    if (!validators.obrigatorio(endereco)) {
      Alert.alert('Campo obrigatorio', 'Informe o endereco.');
      return;
    }
    if (!validators.obrigatorio(cidade)) {
      Alert.alert('Campo obrigatorio', 'Informe a cidade.');
      return;
    }
    if (!validators.nivel(nivel)) {
      Alert.alert('Campo invalido', 'Selecione o nivel de risco.');
      return;
    }
    this.setState({ enviando: true });
    try {
      const usuario = await authService.usuarioAtual();
      let foto_url = null;
      if (fotoUri) foto_url = await storageService.uploadFoto(fotoUri);
      await alertService.criar({
        titulo,
        descricao,
        endereco,
        cidade: normalizarCidade(cidade),
        nivel,
        foto_url,
        criador_id: usuario.id,
        criador_nome: usuario.email,
      });
      Alert.alert('Sucesso!', 'Alerta enviado com sucesso.', [
        { text: 'OK', onPress: () => this.props.navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Erro', e.message || 'Nao foi possivel enviar o alerta.');
    } finally {
      this.setState({ enviando: false });
    }
  };

  renderBotaoNivel = (valor, rotulo, cor) => {
    const ativo = this.state.nivel === valor;
    return (
      <TouchableOpacity
        style={[
          s.botaoNivel,
          { borderColor: cor, backgroundColor: ativo ? cor : 'transparent' },
        ]}
        onPress={() => this.setState({ nivel: valor })}
      >
        <Text style={[s.botaoNivelTxt, { color: ativo ? '#fff' : cor }]}>
          {rotulo}
        </Text>
      </TouchableOpacity>
    );
  };

  render() {
    const { fotoUri, enviando } = this.state;
    return (
      <ScrollView style={s.container} contentContainerStyle={s.conteudo}>
        <TouchableOpacity style={s.areaFoto} onPress={this.escolherFoto}>
          {fotoUri ? (
            <Image source={{ uri: fotoUri }} style={s.fotoPreview} />
          ) : (
            <Text style={s.areaFotoTxt}>Toque para adicionar foto</Text>
          )}
        </TouchableOpacity>
        <Text style={s.rotulo}>Titulo *</Text>
        <TextInput
          style={s.input}
          placeholder="Ex: Alagamento na Rua X"
          onChangeText={t => this.setState({ titulo: t })}
        />
        <Text style={s.rotulo}>Descricao *</Text>
        <TextInput
          style={[s.input, s.inputMulti]}
          placeholder="Descreva o que esta acontecendo..."
          multiline
          numberOfLines={4}
          onChangeText={t => this.setState({ descricao: t })}
        />
        <Text style={s.rotulo}>Endereco *</Text>
        <TextInput
          style={s.input}
          placeholder="Ex: Av. Principal, 1000"
          onChangeText={t => this.setState({ endereco: t })}
        />
        <Text style={s.rotulo}>Cidade *</Text>
        <TextInput
          style={s.input}
          placeholder="Ex: Sao Paulo"
          onChangeText={t => this.setState({ cidade: t })}
        />
        <Text style={s.rotulo}>Nivel de Risco *</Text>
        <View style={s.grupoNivel}>
          {this.renderBotaoNivel('baixo', 'Baixo', COLORS.success)}
          {this.renderBotaoNivel('medio', 'Medio', COLORS.warning)}
          {this.renderBotaoNivel('alto', 'Alto', COLORS.danger)}
        </View>
        <TouchableOpacity
          style={[s.botaoEnviar, enviando && s.desabilitado]}
          onPress={this.enviar}
          disabled={enviando}
        >
          {enviando ? (
            <ActivityIndicator color={COLORS.textInverse} />
          ) : (
            <Text style={s.botaoEnviarTxt}>Enviar Reporte</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    );
  }
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  conteudo: { padding: SPACING.md },
  areaFoto: {
    height: 180,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.medium,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  areaFotoTxt: { color: COLORS.primary, fontWeight: '600' },
  fotoPreview: { width: '100%', height: '100%', borderRadius: RADIUS.medium },
  rotulo: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    marginTop: SPACING.md,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.medium,
    padding: SPACING.md,
    fontSize: FONTS.body,
  },
  inputMulti: { height: 100, textAlignVertical: 'top' },
  grupoNivel: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  botaoNivel: {
    flex: 1,
    padding: SPACING.sm,
    borderRadius: RADIUS.medium,
    borderWidth: 2,
    alignItems: 'center',
  },
  botaoNivelTxt: { fontWeight: 'bold', fontSize: FONTS.body },
  botaoEnviar: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: RADIUS.medium,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  desabilitado: { opacity: 0.6 },
  botaoEnviarTxt: {
    color: COLORS.textInverse,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
});

export default connect()(NewReportScreen);
