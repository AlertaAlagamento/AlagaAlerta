import React, { Component } from 'react';
import { View, FlatList, Text, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import { connect } from 'react-redux';
import NetInfo from '@react-native-community/netinfo';
import { Picker } from '@react-native-picker/picker';
import { setAlertas, adicionarPagina, setCarregando, resetarAlertas, setFiltroRegiao } from '../store/alertsSlice';
import { alertService } from '../services/alertService';
import { mmkvStorage } from '../utils/storage';
import AlertCard from '../components/AlertCard';
import { COLORS, SPACING, FONTS } from '../constants/theme';

class HomeScreen extends Component {
  constructor(props) {
    super(props);
    this.cancelarRealtime = null;
    this.state = {
      mostrarFiltro: false,
      estadoLocal: '',
      cidadeLocal: '',
      estadosIBGE: [],
      cidadesIBGE: [],
    };
  }

  async componentDidMount() {
    this.carregarEstados();
    const cache = mmkvStorage.buscarPagina(0);
    if (cache.length > 0) this.props.setAlertas(cache);
    await this.carregarPrimeiraPagina();
    this.cancelarRealtime = alertService.escutar(() => {
      this.props.resetarAlertas();
      this.carregarPrimeiraPagina();
    });
  }

  componentWillUnmount() {
    if (this.cancelarRealtime) this.cancelarRealtime();
  }

  carregarEstados = async () => {
    try {
      const resp = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome');
      const dados = await resp.json();
      this.setState({ estadosIBGE: dados });
    } catch (e) { console.warn("Erro ao buscar estados", e); }
  }

  carregarCidades = async (uf) => {
    this.setState({ estadoLocal: uf, cidadeLocal: '', cidadesIBGE: [] });
    if (!uf) return;
    try {
      const resp = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`);
      const dados = await resp.json();
      this.setState({ cidadesIBGE: dados });
    } catch (e) { console.warn("Erro ao buscar cidades", e); }
  }

  aplicarFiltro = () => {
    const { estadoLocal, cidadeLocal } = this.state;
    if (!estadoLocal) return;

    this.props.setFiltroRegiao({ estado: estadoLocal, cidade: cidadeLocal || null });
    this.setState({ mostrarFiltro: false });
    this.props.resetarAlertas();
    setTimeout(() => this.carregarPrimeiraPagina(), 100);
  }

  limparFiltro = () => {
    this.setState({ estadoLocal: '', cidadeLocal: '', cidadesIBGE: [], mostrarFiltro: false });
    this.props.setFiltroRegiao({ estado: null, cidade: null });
    this.props.resetarAlertas();
    setTimeout(() => this.carregarPrimeiraPagina(), 100);
  }

  carregarPrimeiraPagina = async () => {
    try {
      const { estadoFiltro, cidadeFiltro } = this.props;
      const { alertas } = await alertService.listarPagina(0, estadoFiltro, cidadeFiltro);
      this.props.setAlertas(alertas);
      mmkvStorage.salvarPagina(0, alertas);
    } catch (e) {
      const net = await NetInfo.fetch();
      if (!net.isConnected) console.warn('Sem internet — usando cache MMKV');
      else console.warn('Erro ao carregar alertas:', e?.message ?? e);
    }
  };

  carregarProximaPagina = async () => {
    const { pagina, temMais, carregando, estadoFiltro, cidadeFiltro } = this.props;
    if (!temMais || carregando) return;
    this.props.setCarregando(true);
    try {
      const { alertas } = await alertService.listarPagina(pagina, estadoFiltro, cidadeFiltro);
      this.props.adicionarPagina(alertas);
      mmkvStorage.salvarPagina(pagina, alertas);
    } catch (e) {
      this.props.setCarregando(false);
      console.warn('Erro ao carregar pagina:', e?.message ?? e);
    }
  };

  renderAlerta = ({ item }) => (
    <AlertCard alerta={item} onPress={() => this.props.navigation.navigate('Detail', { alerta: item })} />
  );

  renderFooter = () => this.props.carregando ? <ActivityIndicator style={s.footer} size="small" color={COLORS.primary} /> : null;

  render() {
    const { lista, navigation, estadoFiltro, cidadeFiltro } = this.props;
    const { mostrarFiltro, estadosIBGE, cidadesIBGE, estadoLocal, cidadeLocal } = this.state;
    const regiaoAtiva = cidadeFiltro ? `${cidadeFiltro}, ${estadoFiltro}` : estadoFiltro;

    return (
      <View style={s.container}>
        <View style={s.header}>
          <View>
            <Text style={s.titulo}>Alertas Ativos</Text>
            {estadoFiltro && <Text style={s.subtituloFiltro}>📍 Em {regiaoAtiva}</Text>}
          </View>
          <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
            <TouchableOpacity
              style={[s.btnHeader, { backgroundColor: estadoFiltro ? COLORS.primary : COLORS.surface }]}
              onPress={() => this.setState({ mostrarFiltro: !mostrarFiltro })}
            >
              <Text style={{ color: estadoFiltro ? COLORS.textInverse : COLORS.textPrimary }}>🔍</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.btnHeader} onPress={() => navigation.navigate('Profile')}>
              <Text>⚙️</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.btnHeader, { backgroundColor: COLORS.primary }]} onPress={() => navigation.navigate('NewReport')}>
              <Text style={{ color: COLORS.textInverse, fontWeight: 'bold' }}>+ Novo</Text>
            </TouchableOpacity>
          </View>
        </View>

        {mostrarFiltro && (
          <View style={s.painelFiltro}>
            <Text style={s.rotulo}>Filtrar por região:</Text>
            <View style={s.pickerContainer}>
              <Picker selectedValue={estadoLocal} onValueChange={(v) => this.carregarCidades(v)}>
                <Picker.Item label="Todos os Estados" value="" />
                {estadosIBGE.map(est => <Picker.Item key={est.id} label={est.nome} value={est.sigla} />)}
              </Picker>
            </View>
            <View style={[s.pickerContainer, { marginTop: SPACING.sm }]}>
              <Picker selectedValue={cidadeLocal} onValueChange={(v) => this.setState({ cidadeLocal: v })} enabled={cidadesIBGE.length > 0}>
                <Picker.Item label="Todas as Cidades" value="" />
                {cidadesIBGE.map(cid => <Picker.Item key={cid.id} label={cid.nome} value={cid.nome} />)}
              </Picker>
            </View>
            <View style={s.botoesFiltro}>
              <TouchableOpacity style={s.btnLimpar} onPress={this.limparFiltro}><Text style={s.btnLimparTxt}>Limpar</Text></TouchableOpacity>
              <TouchableOpacity style={[s.btnAplicar, !estadoLocal && { opacity: 0.5 }]} onPress={this.aplicarFiltro} disabled={!estadoLocal}>
                <Text style={s.btnAplicarTxt}>Aplicar Filtro</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <FlatList
          data={lista}
          keyExtractor={item => String(item.id)}
          renderItem={this.renderAlerta}
          contentContainerStyle={s.lista}
          onEndReached={this.carregarProximaPagina}
          onEndReachedThreshold={0.3}
          ListFooterComponent={this.renderFooter}
          ListEmptyComponent={<Text style={s.vazio}>Nenhum alerta encontrado.</Text>}
        />
      </View>
    );
  }
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.surface, padding: SPACING.md, elevation: 2, zIndex: 10 },
  titulo: { fontSize: FONTS.title, fontWeight: 'bold', color: COLORS.textPrimary },
  subtituloFiltro: { fontSize: FONTS.small, color: COLORS.primary, fontWeight: '600', marginTop: 2 },
  btnHeader: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, justifyContent: 'center' },
  painelFiltro: { backgroundColor: COLORS.surface, padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  rotulo: { fontSize: FONTS.body, fontWeight: 'bold', color: COLORS.textPrimary, marginBottom: SPACING.sm },
  pickerContainer: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, overflow: 'hidden' },
  botoesFiltro: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: SPACING.md, gap: SPACING.md },
  btnLimpar: { padding: SPACING.sm },
  btnLimparTxt: { color: COLORS.danger, fontWeight: 'bold' },
  btnAplicar: { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.md, paddingVertical: 8, borderRadius: 8 },
  btnAplicarTxt: { color: COLORS.textInverse, fontWeight: 'bold' },
  lista: { padding: SPACING.md, paddingBottom: SPACING.xxl },
  footer: { paddingVertical: SPACING.lg },
  vazio: { textAlign: 'center', marginTop: SPACING.xxl, color: COLORS.textSecondary },
});

const mapStateToProps = state => ({
  lista: state.alerts.lista,
  pagina: state.alerts.pagina,
  temMais: state.alerts.temMais,
  carregando: state.alerts.carregando,
  estadoFiltro: state.alerts.estadoFiltro,
  cidadeFiltro: state.alerts.cidadeFiltro,
});

const mapDispatchToProps = { setAlertas, adicionarPagina, setCarregando, resetarAlertas, setFiltroRegiao };

export default connect(mapStateToProps, mapDispatchToProps)(HomeScreen);