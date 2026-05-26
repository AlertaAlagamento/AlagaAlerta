import React, { Component } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Image,
  StyleSheet, Alert, ActivityIndicator, ScrollView,
} from 'react-native';
import { connect } from 'react-redux';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { Picker } from '@react-native-picker/picker';
import { adicionarNovoAlerta } from '../store/alertsSlice'; 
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
      titulo: '', descricao: '', endereco: '',
      bairro: '', 
      estado: '', cidade: '', // Campos de localização
      estados: [], cidades: [], // Listas populadas pelo IBGE
      nivel: 'medio', fotoUri: null, enviando: false,
    };
  }

  
  componentDidMount() {
    this.carregarEstados();
  }

  carregarEstados = async () => {
    try {
      const resp = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome');
      const dados = await resp.json();
      this.setState({ estados: dados });
    } catch (e) {
      console.warn("Erro ao buscar estados do IBGE", e);
    }
  }

  carregarCidades = async (uf) => {
    // Reseta a cidade sempre que o estado muda
    this.setState({ estado: uf, cidade: '', cidades: [] });
    if (!uf) return;

    try {
      const resp = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`);
      const dados = await resp.json();
      this.setState({ cidades: dados });
    } catch (e) {
      console.warn("Erro ao buscar cidades do IBGE", e);
    }
  }

  processarImagem = (response) => {
    if (response.didCancel || response.errorCode) return;
    const asset = response.assets?.[0];
    if (asset?.uri) this.setState({ fotoUri: asset.uri });
  }

  escolherFoto = () => {
    Alert.alert(
      'Adicionar foto',
      'Como deseja adicionar a foto?',
      [
        {
          text: 'Tirar Foto',
          onPress: () => launchCamera({ mediaType: 'photo', quality: 0.7, saveToPhotos: false }, this.processarImagem),
        },
        {
          text: 'Escolher da Galeria',
          onPress: () => launchImageLibrary({ mediaType: 'photo', quality: 0.7 }, this.processarImagem),
        },
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  }

  enviar = async () => {
    if (this.state.enviando) return;

    const { titulo, descricao, endereco, bairro, cidade, estado, nivel, fotoUri } = this.state;

    if (!validators.obrigatorio(titulo)) return Alert.alert('Campo obrigatorio', 'Informe o titulo.');
    if (!validators.obrigatorio(descricao)) return Alert.alert('Campo obrigatorio', 'Informe a descricao.');
    if (!validators.obrigatorio(endereco)) return Alert.alert('Campo obrigatorio', 'Informe o endereco.');
    if (!validators.obrigatorio(bairro)) return Alert.alert('Campo obrigatorio', 'Informe o bairro.');
    if (!validators.obrigatorio(estado)) return Alert.alert('Campo obrigatorio', 'Selecione o estado.');
    if (!validators.obrigatorio(cidade)) return Alert.alert('Campo obrigatorio', 'Selecione a cidade.');
    if (!validators.nivel(nivel)) return Alert.alert('Campo invalido', 'Selecione o nivel de risco.');

    this.setState({ enviando: true });
    try {
      const usuario = await authService.usuarioAtual();
      let foto_url = null;
      if (fotoUri) foto_url = await storageService.uploadFoto(fotoUri);

      // 1. Guardamos o resultado do banco de dados numa variável
      const novoAlertaCriado = await alertService.criar({
        titulo,
        descricao,
        endereco,
        bairro,
        cidade: normalizarCidade(cidade),
        estado,
        nivel,
        foto_url,
        criador_id:   usuario.id,
        criador_nome: usuario.nome || `Cidadão Anônimo #${usuario.id.substring(0, 6).toUpperCase()}`,
      });

      
      if (novoAlertaCriado) {
        this.props.dispatch(adicionarNovoAlerta(novoAlertaCriado));
      }

      Alert.alert('Sucesso!', 'Alerta enviado com sucesso.', [
        { text: 'OK', onPress: () => this.props.navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Erro', e.message || 'Nao foi possivel enviar o alerta.');
    } finally {
      this.setState({ enviando: false });
    }
  }

  renderBotaoNivel = (valor, rotulo, cor) => {
    const ativo = this.state.nivel === valor;
    return (
      <TouchableOpacity
        style={[s.botaoNivel, { borderColor: cor, backgroundColor: ativo ? cor : 'transparent' }]}
        onPress={() => this.setState({ nivel: valor })}
      >
        <Text style={[s.botaoNivelTxt, { color: ativo ? '#fff' : cor }]}>{rotulo}</Text>
      </TouchableOpacity>
    );
  }

  render() {
    const { fotoUri, enviando, estados, cidades, estado, cidade } = this.state;
    return (
      <ScrollView style={s.container} contentContainerStyle={s.conteudo}>
        <TouchableOpacity style={s.areaFoto} onPress={this.escolherFoto}>
          {fotoUri
            ? <Image source={{ uri: fotoUri }} style={s.fotoPreview} />
            : <Text style={s.areaFotoTxt}>Toque para adicionar foto</Text>
          }
        </TouchableOpacity>

        <Text style={s.rotulo}>Titulo *</Text>
        <TextInput style={s.input} placeholder="Ex: Alagamento na Rua X"
          onChangeText={t => this.setState({ titulo: t })} />

        <Text style={s.rotulo}>Descricao *</Text>
        <TextInput style={[s.input, s.inputMulti]}
          placeholder="Descreva o que esta acontecendo..."
          multiline numberOfLines={4}
          onChangeText={t => this.setState({ descricao: t })} />

        <Text style={s.rotulo}>Endereco *</Text>
        <TextInput style={s.input} placeholder="Ex: Av. Principal, 1000"
          onChangeText={t => this.setState({ endereco: t })} />

        <Text style={s.rotulo}>Bairro *</Text>
        <TextInput style={s.input} placeholder="Ex: Centro, Copacabana, etc."
          value={this.state.bairro}
          onChangeText={t => this.setState({ bairro: t })} />

        {/* --- INÍCIO DOS MENUS DO IBGE --- */}
        <Text style={s.rotulo}>Estado *</Text>
        <View style={s.pickerContainer}>
          <Picker
            selectedValue={estado}
            onValueChange={(itemValue) => this.carregarCidades(itemValue)}
          >
            <Picker.Item label="Selecione um Estado..." value="" color={COLORS.textSecondary} />
            {estados.map(est => (
              <Picker.Item key={est.id} label={est.nome} value={est.sigla} color={COLORS.textPrimary} />
            ))}
          </Picker>
        </View>

        <Text style={s.rotulo}>Cidade *</Text>
        <View style={s.pickerContainer}>
          <Picker
            selectedValue={cidade}
            onValueChange={(itemValue) => this.setState({ cidade: itemValue })}
            enabled={cidades.length > 0}
          >
            <Picker.Item label={estado ? "Selecione a Cidade..." : "Primeiro selecione o Estado"} value="" color={COLORS.textSecondary} />
            {cidades.map(cid => (
              <Picker.Item key={cid.id} label={cid.nome} value={cid.nome} color={COLORS.textPrimary} />
            ))}
          </Picker>
        </View>
        {/* --- FIM DOS MENUS --- */}

        <Text style={s.rotulo}>Nivel de Risco *</Text>
        <View style={s.grupoNivel}>
          {this.renderBotaoNivel('baixo', 'Baixo', COLORS.success)}
          {this.renderBotaoNivel('medio', 'Medio', COLORS.warning)}
          {this.renderBotaoNivel('alto',  'Alto',  COLORS.danger)}
        </View>

        <TouchableOpacity
          style={[s.botaoEnviar, enviando && s.desabilitado]}
          onPress={this.enviar}
          disabled={enviando}
        >
          {enviando
            ? <ActivityIndicator color={COLORS.textInverse} />
            : <Text style={s.botaoEnviarTxt}>Enviar Reporte</Text>
          }
        </TouchableOpacity>
      </ScrollView>
    );
  }
}

const s = StyleSheet.create({
  container:     { flex: 1, backgroundColor: COLORS.background },
  conteudo:      { padding: SPACING.md },
  areaFoto:      { height: 180, backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.medium, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.md },
  areaFotoTxt:   { color: COLORS.primary, fontWeight: '600' },
  fotoPreview:   { width: '100%', height: '100%', borderRadius: RADIUS.medium },
  rotulo:        { fontSize: FONTS.body, fontWeight: '600', color: COLORS.textPrimary, marginBottom: SPACING.xs, marginTop: SPACING.md },
  input:         { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.medium, padding: SPACING.md, fontSize: FONTS.body },
  inputMulti:    { height: 100, textAlignVertical: 'top' },
  pickerContainer: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.medium, overflow: 'hidden' }, // Estilo adicionado para manter consistência com o TextInput
  grupoNivel:    { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  botaoNivel:    { flex: 1, padding: SPACING.sm, borderRadius: RADIUS.medium, borderWidth: 2, alignItems: 'center' },
  botaoNivelTxt: { fontWeight: 'bold', fontSize: FONTS.body },
  botaoEnviar:   { backgroundColor: COLORS.primary, padding: SPACING.md, borderRadius: RADIUS.medium, alignItems: 'center', marginTop: SPACING.lg },
  desabilitado:  { opacity: 0.6 },
  botaoEnviarTxt:{ color: COLORS.textInverse, fontSize: FONTS.body, fontWeight: 'bold' },
});

export default connect()(NewReportScreen);