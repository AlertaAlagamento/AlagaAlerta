import React, { Component } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { connect } from 'react-redux';
import { authService } from '../services/authService';
import { validators } from '../utils/validators';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

class LoginScreen extends Component {
  constructor(props) {
    super(props);
    this.state = { email: '', senha: '', carregando: false };
  }

  login = async () => {
    const { email, senha } = this.state;
    if (!validators.email(email)) {
      Alert.alert('Campo invalido', 'Informe um e-mail valido.');
      return;
    }
    if (!validators.senha(senha)) {
      Alert.alert('Campo invalido', 'A senha deve ter no minimo 6 caracteres.');
      return;
    }
    this.setState({ carregando: true });
    try {
      await authService.login(email, senha);
    } catch (e) {
      Alert.alert('Erro ao entrar', e.message || 'Verifique suas credenciais.');
    } finally {
      this.setState({ carregando: false });
    }
  };

  render() {
    const { carregando } = this.state;
    return (
      <KeyboardAvoidingView
        style={s.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Text style={s.logo}>AlagaAlerta</Text>
        <Text style={s.subtitulo}>Alertas colaborativos de alagamento</Text>
        <TextInput
          style={s.input}
          placeholder="E-mail"
          keyboardType="email-address"
          autoCapitalize="none"
          onChangeText={t => this.setState({ email: t })}
        />
        <TextInput
          style={s.input}
          placeholder="Senha"
          secureTextEntry
          onChangeText={t => this.setState({ senha: t })}
        />
        <TouchableOpacity
          style={[s.botao, carregando && s.desabilitado]}
          onPress={this.login}
          disabled={carregando}
        >
          {carregando ? (
            <ActivityIndicator color={COLORS.textInverse} />
          ) : (
            <Text style={s.botaoTxt}>Entrar</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => this.props.navigation.navigate('Register')}
        >
          <Text style={s.link}>Nao tem conta? Cadastre-se</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    );
  }
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  logo: {
    fontSize: FONTS.display,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  subtitulo: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.medium,
    padding: SPACING.md,
    fontSize: FONTS.body,
    marginBottom: SPACING.md,
  },
  botao: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: RADIUS.medium,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  desabilitado: { opacity: 0.6 },
  botaoTxt: {
    color: COLORS.textInverse,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
  link: { color: COLORS.primary, textAlign: 'center', fontSize: FONTS.body },
});

export default connect()(LoginScreen);
