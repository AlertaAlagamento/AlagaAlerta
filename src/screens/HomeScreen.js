import React, { Component } from 'react';
import {
  View,
  FlatList,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { connect } from 'react-redux';
import NetInfo from '@react-native-community/netinfo';
import {
  setAlertas,
  adicionarPagina,
  setCarregando,
  resetarAlertas,
} from '../store/alertsSlice';
import { alertService } from '../services/alertService';
import { mmkvStorage } from '../utils/storage';
import AlertCard from '../components/AlertCard';
import { COLORS, SPACING, FONTS } from '../constants/theme';

class HomeScreen extends Component {
  constructor(props) {
    super(props);
    this.cancelarRealtime = null;
  }

  async componentDidMount() {
    // PASSO 1: cache MMKV — sincrono e instantaneo
    const cache = mmkvStorage.buscarPagina(0);
    if (cache.length > 0) this.props.setAlertas(cache);

    // PASSO 2: dados atualizados do Supabase
    await this.carregarPrimeiraPagina();

    // PASSO 3: listener realtime
    this.cancelarRealtime = alertService.escutar(() => {
      this.props.resetarAlertas();
      this.carregarPrimeiraPagina();
    });
  }

  componentWillUnmount() {
    if (this.cancelarRealtime) this.cancelarRealtime();
  }

  carregarPrimeiraPagina = async () => {
    try {
      const { alertas } = await alertService.listarPagina(0);
      this.props.setAlertas(alertas);
      mmkvStorage.salvarPagina(0, alertas);
    } catch (e) {
      const net = await NetInfo.fetch();
      if (!net.isConnected) {
        console.warn('Sem internet — usando cache MMKV');
      } else {
        console.warn('Erro ao carregar alertas:', e?.message ?? e);
      }
    }
  };

  carregarProximaPagina = async () => {
    const { pagina, temMais, carregando } = this.props;
    if (!temMais || carregando) return;
    this.props.setCarregando(true);
    try {
      const { alertas } = await alertService.listarPagina(pagina);
      this.props.adicionarPagina(alertas);
      mmkvStorage.salvarPagina(pagina, alertas);
    } catch (e) {
      this.props.setCarregando(false);
      console.warn('Erro ao carregar pagina:', e?.message ?? e);
    }
  };

  renderAlerta = ({ item }) => (
    <AlertCard
      alerta={item}
      onPress={() => this.props.navigation.navigate('Detail', { alerta: item })}
    />
  );

  renderFooter = () => {
    if (!this.props.carregando) return null;
    return (
      <ActivityIndicator style={s.footer} size="small" color={COLORS.primary} />
    );
  };

  render() {
    const { lista, navigation } = this.props;
    return (
      <View style={s.container}>
        <View style={s.header}>
          <Text style={s.titulo}>Alertas Ativos</Text>
          
          {/* Adicionamos uma View com flexDirection 'row' para colocar os botões lado a lado */}
          <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
            
            {/* NOVO BOTÃO DE PERFIL */}
            <TouchableOpacity
              style={[s.btnNovo, { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border }]}
              onPress={() => navigation.navigate('Profile')}
            >
              <Text style={[s.btnNovoTxt, { color: COLORS.textPrimary }]}>⚙️ Perfil</Text>
            </TouchableOpacity>

            {/* BOTÃO NOVO ORIGINAL */}
            <TouchableOpacity
              style={s.btnNovo}
              onPress={() => navigation.navigate('NewReport')}
            >
              <Text style={s.btnNovoTxt}>+ Novo</Text>
            </TouchableOpacity>

          </View>
        </View>
        
        <FlatList
          data={lista}
          keyExtractor={item => String(item.id)}
          renderItem={this.renderAlerta}
          contentContainerStyle={s.lista}
          onEndReached={this.carregarProximaPagina}
          onEndReachedThreshold={0.3}
          ListFooterComponent={this.renderFooter}
          ListEmptyComponent={<Text style={s.vazio}>Nenhum alerta ativo.</Text>}
        />
      </View>
    );
  }
}
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    elevation: 2,
  },
  titulo: {
    fontSize: FONTS.title,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  btnNovo: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
  },
  btnNovoTxt: { color: COLORS.textInverse, fontWeight: 'bold' },
  lista: { padding: SPACING.md, paddingBottom: SPACING.xxl },
  footer: { paddingVertical: SPACING.lg },
  vazio: {
    textAlign: 'center',
    marginTop: SPACING.xxl,
    color: COLORS.textSecondary,
  },
});
const mapStateToProps = state => ({
  lista: state.alerts.lista,
  pagina: state.alerts.pagina,
  temMais: state.alerts.temMais,
  carregando: state.alerts.carregando,
});
const mapDispatchToProps = {
  setAlertas,
  adicionarPagina,
  setCarregando,
  resetarAlertas,
};
export default connect(mapStateToProps, mapDispatchToProps)(HomeScreen);