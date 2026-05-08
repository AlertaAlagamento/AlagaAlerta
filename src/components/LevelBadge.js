import React, { Component } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

const NIVEL = {
  alto: { cor: COLORS.danger, label: 'ALTO' },
  medio: { cor: COLORS.warning, label: 'MEDIO' },
  baixo: { cor: COLORS.success, label: 'BAIXO' },
};

class LevelBadge extends Component {
  render() {
    const { nivel } = this.props;
    const cfg = NIVEL[nivel] || NIVEL.baixo;
    return (
      <View style={[s.badge, { backgroundColor: cfg.cor }]}>
        <Text style={s.texto}>{cfg.label}</Text>
      </View>
    );
  }
}

const s = StyleSheet.create({
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  texto: {
    color: COLORS.textInverse,
    fontSize: FONTS.caption,
    fontWeight: 'bold',
  },
});

export default LevelBadge;
