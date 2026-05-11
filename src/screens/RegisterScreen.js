import React, { Component } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { connect } from 'react-redux';
import { authService } from '../services/authService';
import { validators } from '../utils/validators';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

class RegisterScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      nome: '',
      email: '',
      cidade: '',
      senha: '',
      carregando: false,
    };
  }

  cadastrar = async () => {
    const { nome, email, cidade, senha } = this.state;
    if (!validators.obrigatorio(nome)) {
      Alert.alert('Campo obrigatorio', 'Informe seu nome.');
      return;
    }
    if (!validators.email(email)) {
      Alert.alert('Campo invalido', 'Informe um e-mail valido.');
      return;
    }
    if (!validators.obrigatorio(cidade)) {
      Alert.alert('Campo obrigatorio', 'Informe sua cidade.');
      return;
    }
    if (!validators.senha(senha)) {
      Alert.alert('Campo invalido', 'A senha deve ter no minimo 6 caracteres.');
      return;
    }
    this.setState({ carregando: true });
    try {
      await authService.cadastrar({ nome, email, cidade, senha });
    } catch (e) {
      Alert.alert('Erro ao cadastrar', e.message || 'Tente novamente.');
    } finally {
      this.setState({ carregando: false });
    }
  };

  render() {
    const { carregando } = this.state;
    return (
      <KeyboardAvoidingView
        style={s.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={s.container}>
          <Text style={s.titulo}>Criar conta</Text>
          <TextInput
            style={s.input}
            placeholder="Nome de Usuário"
            onChangeText={t => this.setState({ nome: t })}
          />
          <TextInput
            style={s.input}
            placeholder="E-mail"
            keyboardType="email-address"
            autoCapitalize="none"
            onChangeText={t => this.setState({ email: t })}
          />
          <TextInput
            style={s.input}
            placeholder="Cidade"
            onChangeText={t => this.setState({ cidade: t })}
          />
          <TextInput
            style={s.input}
            placeholder="Senha (minimo 6 caracteres)"
            secureTextEntry
            onChangeText={t => this.setState({ senha: t })}
          />
          <TouchableOpacity
            style={[s.botao, carregando && s.desabilitado]}
            onPress={this.cadastrar}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator color={COLORS.textInverse} />
            ) : (
              <Text style={s.botaoTxt}>Criar conta</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => this.props.navigation.goBack()}>
            <Text style={s.link}>Ja tenho conta</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }
}

const s = StyleSheet.create({
  keyboardView: { flex: 1 },
  container: {
    flexGrow: 1,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  titulo: {
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    color: COLORS.primary,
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

export default connect()(RegisterScreen);
