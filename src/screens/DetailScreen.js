import React, { Component } from 'react';
import {
  View, Text, Image, ScrollView, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, Linking, Platform
} from 'react-native';
import { connect } from 'react-redux';
import { WebView } from 'react-native-webview'; 
import { alertService } from '../services/alertService';
import { authService } from '../services/authService';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { removerAlerta } from '../store/alertsSlice';

const NIVEL = {
  alto:  { cor: COLORS.danger,  label: 'ALTO' },
  medio: { cor: COLORS.warning, label: 'MÉDIO' },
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
            this.props.dispatch(removerAlerta(alerta.id));
            Alert.alert('Sucesso', 'Alerta encerrado.', [
              { text: 'OK', onPress: () => this.props.navigation.goBack() }
            ]);
          } catch (e) {
            Alert.alert('Erro', e.message || 'Nao foi possivel encerrar.');
            this.setState({ encerrando: false });
          }
        },
      },
    ]);
  };

  abrirNavegadorGps = (alerta) => {
    const query = encodeURIComponent(`${alerta.endereco}, ${alerta.cidade}`);
    const url = Platform.OS === 'ios' ? `maps:0,0?q=${query}` : `geo:0,0?q=${query}`;
    Linking.openURL(url);
  };

  render() {
    const alerta = this.props.route.params?.alerta;
    const { usuarioAtualId, encerrando } = this.state;

    if (!alerta) {
      return (
        <View style={s.center}><Text style={s.erro}>Alerta não encontrado.</Text></View>
      );
    }

    const cfg = NIVEL[alerta.nivel] || NIVEL.baixo;
    const eCriador = usuarioAtualId === alerta.criador_id;

    // A MÁGICA DO MAPA: Código HTML injetado que busca a coordenada e desenha a área!
    const mapHtml = `
      <!DOCTYPE html>
      <html>
      <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
          <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
          <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
          <style>
              body { padding: 0; margin: 0; background-color: #f4f4f4;}
              html, body, #map { height: 100%; width: 100%; }
          </style>
      </head>
      <body>
          <div id="map"></div>
          <script>
              async function initMap() {
                  try {
                      // 1. Busca a coordenada exata da Rua + Cidade
                      let res = await fetch('https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(alerta.endereco + ', ' + alerta.cidade + ', Brasil')}');
                      let data = await res.json();
                      let lat, lon, zoom, radius;
                      
                      if (data && data.length > 0) {
                          lat = data[0].lat; lon = data[0].lon; zoom = 16; radius = 150; // Zoom perto, área menor
                      } else {
                          // 2. Fallback: Se não achar a rua, mostra o centro da cidade
                          res = await fetch('https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(alerta.cidade + ', Brasil')}');
                          data = await res.json();
                          if (data && data.length > 0) {
                              lat = data[0].lat; lon = data[0].lon; zoom = 13; radius = 800; // Zoom médio, área maior
                          } else {
                              lat = -14.2350; lon = -51.9253; zoom = 4; radius = 0; // Brasil
                          }
                      }

                      var map = L.map('map', { zoomControl: false }).setView([lat, lon], zoom);
                      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

                      if (radius > 0) {
                          // Desenha a Área Pintada com a COR DO NÍVEL DO ALERTA
                          L.circle([lat, lon], {
                              color: '${cfg.cor}',
                              fillColor: '${cfg.cor}',
                              fillOpacity: 0.4,
                              radius: radius
                          }).addTo(map);
                          
                          // Adiciona o Pin
                          L.marker([lat, lon]).addTo(map);
                      }
                  } catch (e) {
                      document.getElementById('map').innerHTML = '<div style="padding:20px; text-align:center; font-family:sans-serif; color:#666;">Erro ao carregar o mapa.</div>';
                  }
              }
              initMap();
          </script>
      </body>
      </html>
    `;

    return (
      <ScrollView style={s.container}>
        {alerta.foto_url ? (
          <Image source={{ uri: alerta.foto_url }} style={s.foto} />
        ) : (
          <View style={s.semFoto}><Text style={s.semFotoTxt}>Sem foto do local</Text></View>
        )}
        
        <View style={s.conteudo}>
          <View style={s.linha}>
            <Text style={s.titulo}>{alerta.titulo}</Text>
            <View style={[s.badge, { backgroundColor: cfg.cor }]}>
              <Text style={s.badgeTxt}>{cfg.label}</Text>
            </View>
          </View>
          
          <Text style={s.rotulo}>Descrição</Text>
          <Text style={s.valor}>{alerta.descricao}</Text>

          <Text style={s.rotulo}>Endereço do Alagamento</Text>
          <Text style={s.valor}>{alerta.endereco}, {alerta.cidade}</Text>

          {/* --- O MAPA VISUAL RENDERIZADO AQUI --- */}
          <Text style={s.rotulo}>Visão do Mapa</Text>
          <View style={s.mapaContainer}>
            <WebView 
              source={{ html: mapHtml }} 
              style={s.flex1} 
              scrollEnabled={false} // Evita travar a rolagem da tela
            />
          </View>

          <TouchableOpacity 
            style={s.botaoRota} 
            onPress={() => this.abrirNavegadorGps(alerta)}
          >
            <Text style={s.botaoRotaTxt}>📍 Abrir no GPS do Celular</Text>
          </TouchableOpacity>
          {/* ------------------------------------- */}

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
  flex1: { flex: 1 },
  container: { flex: 1, backgroundColor: COLORS.background },
  foto: { width: '100%', height: 220 },
  semFoto: { width: '100%', height: 120, backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center' },
  semFotoTxt: { color: COLORS.textSecondary },
  conteudo: { padding: SPACING.md },
  linha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  titulo: { flex: 1, fontSize: FONTS.heading, fontWeight: 'bold', color: COLORS.textPrimary },
  badge: { paddingHorizontal: SPACING.sm, paddingVertical: 4, borderRadius: RADIUS.pill, marginLeft: SPACING.sm },
  badgeTxt: { color: COLORS.textInverse, fontSize: FONTS.caption, fontWeight: 'bold' },
  rotulo: { fontSize: FONTS.caption, color: COLORS.textSecondary, marginTop: SPACING.md, marginBottom: SPACING.xs },
  valor: { fontSize: FONTS.body, color: COLORS.textPrimary },
  
  // Estilos novos para o Mapa e Botão
  mapaContainer: { height: 200, width: '100%', borderRadius: RADIUS.medium, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border, marginTop: SPACING.xs },
  botaoRota: { backgroundColor: COLORS.surface, padding: SPACING.sm, borderRadius: RADIUS.medium, alignItems: 'center', marginTop: SPACING.sm, borderWidth: 1, borderColor: COLORS.primary },
  botaoRotaTxt: { color: COLORS.primary, fontSize: FONTS.body, fontWeight: 'bold' },

  botaoEncerrar: { backgroundColor: COLORS.danger, padding: SPACING.md, borderRadius: RADIUS.medium, alignItems: 'center', marginTop: SPACING.xl },
  desabilitado: { opacity: 0.6 },
  botaoEncerrarTxt: { color: COLORS.textInverse, fontSize: FONTS.body, fontWeight: 'bold' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  erro: { color: COLORS.textSecondary },
});

export default connect()(DetailScreen);