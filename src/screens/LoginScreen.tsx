
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { obtenerClima, ClimaData } from '../config/weather';

interface LoginScreenProps {
  navigation: any;
}

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  const [clima, setClima] = useState<ClimaData | null>(null);
  const [cargandoClima, setCargandoClima] = useState(true);

  useEffect(() => {
    obtenerClima().then((data) => {
      setClima(data);
      setCargandoClima(false);
    });
  }, []);

  const handleLogin = async (): Promise<void> => {
    if (!email || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      await signIn(email.trim(), password);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error
        ? error.message
        : 'Error desconocido';

      Alert.alert(
        'Error al iniciar sesión',
        errorMessage === 'Invalid login credentials'
          ? 'Email o contraseña incorrectos'
          : errorMessage
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.card}>

        {/* Logo / Título */}
        <View style={styles.header}>
          <Text style={styles.emoji}>🍼</Text>
          <Text style={styles.title}>Guardería</Text>
          <Text style={styles.subtitle}>Inicia sesión para continuar</Text>

          {/* 🌤 Tarjeta de clima */}
          <View style={styles.climaCard}>
            {cargandoClima ? (
              <ActivityIndicator size="small" color="#1a237e" />
            ) : clima ? (
              <>
                <Text style={styles.climaEmoji}>{clima.emoji}</Text>
                <Text style={styles.climaInfo}>{clima.temperatura}°C · {clima.descripcion}</Text>
              </>
            ) : null}
          </View>
        </View>

        {/* Formulario */}
        <View style={styles.form}>
          <Text style={styles.label}>Correo electrónico</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="tucorreo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Contraseña</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Iniciar Sesión</Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.linkText}>
            ¿No tienes cuenta? <Text style={styles.linkTextBold}>Regístrate</Text>
          </Text>
        </TouchableOpacity>

      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f7ff',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  emoji: { fontSize: 52, marginBottom: 8 },
  title: { fontSize: 26, fontWeight: '700', color: '#1a237e', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#666' },
  form: { gap: 4 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1.5,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    backgroundColor: '#fafafa',
    color: '#333',
  },
  button: {
    backgroundColor: '#1a237e',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: { backgroundColor: '#9fa8da' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  linkButton: { alignItems: 'center', marginTop: 16, padding: 8 },
  linkText: { fontSize: 14, color: '#666' },
  linkTextBold: { color: '#1a237e', fontWeight: '700' },
  climaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    backgroundColor: '#e3f2fd',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  climaEmoji: { fontSize: 20 },
  climaInfo: { fontSize: 13, color: '#1a237e', fontWeight: '600' },
});