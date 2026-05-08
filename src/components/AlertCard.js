import React, { Component } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONTS, RADIUS, SHADOWS } from '../constants/theme';
const NIVEL = {
  alto: { cor: COLORS.danger, label: 'ALTO' },
  medio: { cor: COLORS.warning, label: 'MEDIO' },
  baixo: { cor: COLORS.success, label: 'BAIXO' },
};
class AlertCard extends Component {
  render() {
    const { alerta, onPress } = this.props;
    const cfg = NIVEL[alerta.nivel] || NIVEL.baixo;
    return (
      <TouchableOpacity style={s.card} onPress={onPress} activeOpacity={0.8}>
        <View style={s.linha}>
          <Text style={s.titulo} numberOfLines={1}>
            {alerta.titulo}
          </Text>
          <View style={[s.badge, { backgroundColor: cfg.cor }]}>
            <Text style={s.badgeTxt}>{cfg.label}</Text>
          </View>
        </View>
        <Text style={s.endereco} numberOfLines={1}>
          {alerta.endereco}
        </Text>
        <Text style={s.cidade}>{alerta.cidade}</Text>
      </TouchableOpacity>
    );
  }
}
const s = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.medium,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.card,
  },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titulo: {
    flex: 1,
    fontSize: FONTS.title,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    marginLeft: SPACING.sm,
  },
  badgeTxt: {
    color: COLORS.textInverse,
    fontSize: FONTS.caption,
    fontWeight: 'bold',
  },
  endereco: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  cidade: { fontSize: FONTS.caption, color: COLORS.textSecondary },
});
export default AlertCard;
