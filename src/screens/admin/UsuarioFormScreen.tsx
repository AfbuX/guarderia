// src/screens/admin/UsuarioFormScreen.tsx
// Crear o editar un usuario — solo el admin
import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { supabase } from '../../config/supabase';
import { Perfil, Rol } from '../../types';

const ROLES: Rol[] = ['padre', 'guardiana', 'admin'];

export default function UsuarioFormScreen({ route, navigation }: { route: any; navigation: any }): React.JSX.Element {
  // Si viene perfilId en los parámetros = modo edición, si no = modo creación
  const { perfilId } = route.params as { perfilId?: string };
  const esEdicion = !!perfilId;

  const [loading, setLoading] = useState<boolean>(false);
  const [cargando, setCargando] = useState<boolean>(esEdicion);

  // Campos del formulario
  const [nombre, setNombre] = useState<string>('');
  const [telefono, setTelefono] = useState<string>('');
  const [rol, setRol] = useState<Rol>('padre');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  useEffect(() => {
    navigation.setOptions({ title: esEdicion ? 'Editar Usuario' : 'Nuevo Usuario' });
    if (esEdicion) fetchPerfil();
  }, []);

  const fetchPerfil = async (): Promise<void> => {
    const { data, error } = await supabase
      .from('Perfiles')
      .select('*')
      .eq('id', perfilId)
      .single();

    if (data) {
      const p = data as Perfil;
      setNombre(p.nombre);
      setTelefono(p.telefono ?? '');
      setRol(p.rol);
      setEmail(p.email ?? '');
    }
    if (error) Alert.alert('Error', error.message);
    setCargando(false);
  };

  const handleGuardar = async (): Promise<void> => {
    if (!nombre.trim()) {
      Alert.alert('Error', 'El nombre es obligatorio');
      return;
    }

    setLoading(true);
    try {
      if (esEdicion) {
        // Modo edición: actualizar perfil existente
        const { error } = await supabase
          .from('Perfiles')
          .update({
            nombre: nombre.trim(),
            telefono: telefono.trim() || null,
            rol,
            updated_at: new Date().toISOString(),
          })
          .eq('id', perfilId);

        if (error) throw error;
        Alert.alert('✅ Éxito', 'Usuario actualizado correctamente', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        // Modo creación: crear usuario en auth + perfil
        if (!email.trim() || !password.trim()) {
          Alert.alert('Error', 'Email y contraseña son obligatorios para crear usuario');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          Alert.alert('Error', 'La contraseña debe tener mínimo 6 caracteres');
          setLoading(false);
          return;
        }

        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password: password.trim(),
          options: { data: { nombre: nombre.trim(), rol } },
        });

        if (error) throw error;

        // Si el rol no es 'padre', actualizar el rol (el trigger lo crea como 'padre' por defecto)
        if (rol !== 'padre') {
          // Esperamos un momento para que el trigger cree el perfil
          await new Promise((resolve) => setTimeout(resolve, 1500));
          await supabase
            .from('Perfiles')
            .update({ rol, telefono: telefono.trim() || null })
            .eq('email', email.trim());
        }

        // Si es guardiana, crear también el registro en tabla Guardianas
        if (rol === 'guardiana') {
          const { data: perfilNuevo } = await supabase
            .from('Perfiles')
            .select('id')
            .eq('email', email.trim())
            .single();

          if (perfilNuevo) {
            await supabase.from('Guardianas').insert({ perfil_id: perfilNuevo.id });
          }
        }

        Alert.alert('✅ Éxito', 'Usuario creado correctamente', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Error desconocido';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  if (cargando) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1a237e" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Nombre completo *</Text>
      <TextInput style={styles.input} value={nombre} onChangeText={setNombre} placeholder="Ana García" autoCapitalize="words" />

      <Text style={styles.label}>Teléfono</Text>
      <TextInput style={styles.input} value={telefono} onChangeText={setTelefono} placeholder="3001234567" keyboardType="phone-pad" />

      <Text style={styles.label}>Rol *</Text>
      <View style={styles.rolesRow}>
        {ROLES.map((r) => (
          <TouchableOpacity
            key={r}
            style={[styles.rolOption, rol === r && styles.rolSelected]}
            onPress={() => setRol(r)}
          >
            <Text style={[styles.rolOptionText, rol === r && styles.rolSelectedText]}>
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Email y contraseña solo al crear */}
      {!esEdicion && (
        <>
          <Text style={styles.label}>Email *</Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="usuario@correo.com" keyboardType="email-address" autoCapitalize="none" />
          <Text style={styles.label}>Contraseña * (mínimo 6 caracteres)</Text>
          <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />
        </>
      )}

      <TouchableOpacity
        style={[styles.btnGuardar, loading && styles.btnDisabled]}
        onPress={handleGuardar}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnGuardarText}>{esEdicion ? 'Guardar cambios' : 'Crear usuario'}</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 20, paddingBottom: 40 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6, marginTop: 16 },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 14, fontSize: 15, borderWidth: 1.5, borderColor: '#ddd', color: '#333' },
  rolesRow: { flexDirection: 'row', gap: 10 },
  rolOption: { flex: 1, borderRadius: 10, padding: 12, borderWidth: 1.5, borderColor: '#ddd', backgroundColor: '#fff', alignItems: 'center' },
  rolSelected: { backgroundColor: '#1a237e', borderColor: '#1a237e' },
  rolOptionText: { fontSize: 13, fontWeight: '600', color: '#555' },
  rolSelectedText: { color: '#fff' },
  btnGuardar: { backgroundColor: '#1a237e', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 28 },
  btnDisabled: { backgroundColor: '#9fa8da' },
  btnGuardarText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});