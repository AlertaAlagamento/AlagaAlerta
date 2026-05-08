import React, { Component } from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

class CustomButton extends Component {
  render() {
    const { titulo, onPress, carregando, desabilitado, estilo } = this.props;
    return (
      <TouchableOpacity
        style={[
          s.botao,
          (carregando || desabilitado) && s.desabilitado,
          estilo,
        ]}
        onPress={onPress}
        disabled={carregando || desabilitado}
      >
        {carregando ? (
          <ActivityIndicator color={COLORS.textInverse} />
        ) : (
          <Text style={s.texto}>{titulo}</Text>
        )}
      </TouchableOpacity>
    );
  }
}

const s = StyleSheet.create({
  botao: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: RADIUS.medium,
    alignItems: 'center',
  },
  desabilitado: { opacity: 0.6 },
  texto: {
    color: COLORS.textInverse,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
});

export default CustomButton;
