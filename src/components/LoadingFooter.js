import React, { Component } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';

class LoadingFooter extends Component {
  render() {
    if (!this.props.visivel) return null;
    return (
      <ActivityIndicator style={s.footer} size="small" color={COLORS.primary} />
    );
  }
}

const s = StyleSheet.create({
  footer: { paddingVertical: SPACING.lg },
});

export default LoadingFooter;
