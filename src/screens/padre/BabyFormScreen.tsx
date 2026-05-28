// src/screens/padre/BabyFormScreen.tsx
// Crear o editar un bebé — Admin y Padre
import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../context/AuthContext';
import { Baby } from '../../types';

export default function BabyFormScreen({ route, navigation }: { route: any; navigation: any }): React.JSX.Element {
  const { babyId } = route.params as { babyId?: number };
  const esEdicion = !!babyId;
  const { perfil } = useAuth();

  const [loading, setLoading] = useState<boolean>(false);
  const [cargando, setCargando] = useState<boolean>(esEdicion);

  const [nombre, setNombre] = useState<string>('');
  const [genero, setGenero] = useState<string>('');
  const [fechaNacimiento, setFechaNacimiento] = useState<string>('');
  const [personalidad, setPersonalidad] = useState<string>('');

  useEffect(() => {
    navigation.setOptions({ title: esEdicion ? 'Editar Bebé' : 'Nuevo Bebé' });
    if (esEdicion) fetchBaby();
  }, []);

  const fetchBaby = async (): Promise<void> => {
    const { data, error } = await supabase
      .from('Babies')
      .select('*')
      .eq('id', babyId)
      .single();

    if (data) {
      const b = data as Baby;
      setNombre(b.nombre);
      setGenero(b.genero ?? '');
      setFechaNacimiento(b.fecha_nacimiento ?? '');
      setPersonalidad(b.personalidad ?? '');
    }
    if (error) Alert.alert('Error', error.message);
    setCargando(false);
  };

  const handleGuardar = async (): Promise<void> => {
    if (!nombre.trim()) {
      Alert.alert('Error', 'El nombre del bebé es obligatorio');
      return;
    }

    setLoading(true);
    try {
      if (esEdicion) {
        const { error } = await supabase
          .from('Babies')
          .update({
            nombre: nombre.trim(),
            genero: genero.trim() || null,
            fecha_nacimiento: fechaNacimiento.trim() || null,
            personalidad: personalidad.trim() || null,
          })
          .eq('id', babyId);

        if (error) throw error;
        Alert.alert('✅ Éxito', 'Bebé actualizado correctamente', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        // Al crear, necesitamos el padre_id del usuario actual (si es padre)
        let padreId: number | null = null;

        if (perfil?.rol === 'padre') {
          const { data: padreData } = await supabase
            .from('Padres')
            .select('id')
            .eq('perfil_id', perfil.id)
            .single();

          if (!padreData) {
            // Si el padre no tiene registro aún, lo creamos
            const { data: nuevoPadre, error: errorPadre } = await supabase
              .from('Padres')
              .insert({ perfil_id: perfil.id })
              .select('id')
              .single();
            if (errorPadre) throw errorPadre;
            padreId = nuevoPadre?.id ?? null;
          } else {
            padreId = padreData.id;
          }
        }

        const { error } = await supabase.from('Babies').insert({
          nombre: nombre.trim(),
          genero: genero.trim() || null,
          fecha_nacimiento: fechaNacimiento.trim() || null,
          personalidad: personalidad.trim() || null,
          padre_id: padreId,
          activo: true,
        });

        if (error) throw error;
        Alert.alert('✅ Éxito', 'Bebé registrado correctamente', [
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

  const handleEliminar = (): void => {
    Alert.alert(
      'Eliminar bebé',
      `¿Estás seguro de que deseas eliminar a ${nombre}? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const { error } = await supabase
              .from('Babies')
              .update({ activo: false }) // Soft delete: marcamos como inactivo, no borramos
              .eq('id', babyId);
            if (error) Alert.alert('Error', error.message);
            else {
              Alert.alert('✅', 'Bebé eliminado correctamente', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            }
          },
        },
      ]
    );
  };

  if (cargando) {
    return <View style={styles.centered}><ActivityIndicator size="large" color="#1a237e" /></View>;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Nombre del bebé *</Text>
      <TextInput style={styles.input} value={nombre} onChangeText={setNombre} placeholder="Sofía" autoCapitalize="words" />

      <Text style={styles.label}>Género</Text>
      <View style={styles.opcionesRow}>
        {['Masculino', 'Femenino', 'Otro'].map((g) => (
          <TouchableOpacity
            key={g}
            style={[styles.opcion, genero === g && styles.opcionSelected]}
            onPress={() => setGenero(g)}
          >
            <Text style={[styles.opcionText, genero === g && styles.opcionSelectedText]}>
              {g === 'Masculino' ? '👦 ' : g === 'Femenino' ? '👧 ' : '🧒 '}{g}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Fecha de nacimiento (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        value={fechaNacimiento}
        onChangeText={setFechaNacimiento}
        placeholder="2024-03-15"
        keyboardType="numeric"
      />

      <Text style={styles.label}>Personalidad / Notas adicionales</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={personalidad}
        onChangeText={setPersonalidad}
        placeholder="Activo, curioso, le gusta la música..."
        multiline
        numberOfLines={3}
      />

      <TouchableOpacity
        style={[styles.btnGuardar, loading && styles.btnDisabled]}
        onPress={handleGuardar}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.btnGuardarText}>{esEdicion ? 'Guardar cambios' : 'Registrar bebé'}</Text>
        }
      </TouchableOpacity>

      {esEdicion && (
        <TouchableOpacity style={styles.btnEliminar} onPress={handleEliminar}>
          <Text style={styles.btnEliminarText}>🗑️ Eliminar bebé</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 20, paddingBottom: 40 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6, marginTop: 16 },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 14, fontSize: 15, borderWidth: 1.5, borderColor: '#ddd', color: '#333' },
  textArea: { height: 90, textAlignVertical: 'top' },
  opcionesRow: { flexDirection: 'row', gap: 8 },
  opcion: { flex: 1, borderRadius: 10, padding: 10, borderWidth: 1.5, borderColor: '#ddd', backgroundColor: '#fff', alignItems: 'center' },
  opcionSelected: { backgroundColor: '#1a237e', borderColor: '#1a237e' },
  opcionText: { fontSize: 12, fontWeight: '600', color: '#555' },
  opcionSelectedText: { color: '#fff' },
  btnGuardar: { backgroundColor: '#1a237e', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 28 },
  btnDisabled: { backgroundColor: '#9fa8da' },
  btnGuardarText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  btnEliminar: { backgroundColor: '#ffebee', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 12, borderWidth: 1.5, borderColor: '#ef9a9a' },
  btnEliminarText: { color: '#c62828', fontSize: 15, fontWeight: '700' },
});