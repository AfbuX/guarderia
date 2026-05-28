// src/screens/shared/ActividadFormScreen.tsx
// Crear o editar actividad — Admin y Guardiana
import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../context/AuthContext';
import { Actividad, TipoActividad } from '../../types';

const TIPOS: TipoActividad[] = ['evento', 'aviso', 'actividad'];
const TIPO_ICONOS: Record<TipoActividad, string> = {
  evento: '🎉',
  aviso: '⚠️',
  actividad: '🎨',
};

export default function ActividadFormScreen({ route, navigation }: { route: any; navigation: any }): React.JSX.Element {
  const { actividadId } = route.params as { actividadId?: number };
  const esEdicion = !!actividadId;
  const { perfil } = useAuth();

  const [loading, setLoading] = useState<boolean>(false);
  const [cargando, setCargando] = useState<boolean>(esEdicion);

  const [titulo, setTitulo] = useState<string>('');
  const [descripcion, setDescripcion] = useState<string>('');
  const [fecha, setFecha] = useState<string>(new Date().toISOString().split('T')[0]);
  const [tipo, setTipo] = useState<TipoActividad>('actividad');

  useEffect(() => {
    navigation.setOptions({ title: esEdicion ? 'Editar Actividad' : 'Nueva Actividad' });
    if (esEdicion) fetchActividad();
  }, []);

  const fetchActividad = async (): Promise<void> => {
    const { data, error } = await supabase
      .from('Actividades')
      .select('*')
      .eq('id', actividadId)
      .single();

    if (data) {
      const a = data as Actividad;
      setTitulo(a.titulo);
      setDescripcion(a.descripcion ?? '');
      setFecha(a.fecha ?? '');
      setTipo(a.tipo ?? 'actividad');
    }
    if (error) Alert.alert('Error', error.message);
    setCargando(false);
  };

  const handleGuardar = async (): Promise<void> => {
    if (!titulo.trim()) {
      Alert.alert('Error', 'El título es obligatorio');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        titulo: titulo.trim(),
        descripcion: descripcion.trim() || null,
        fecha: fecha.trim() || null,
        tipo,
        creado_por: perfil?.id ?? null,
      };

      if (esEdicion) {
        const { error } = await supabase.from('Actividades').update(payload).eq('id', actividadId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('Actividades').insert(payload);
        if (error) throw error;
      }

      Alert.alert('✅ Éxito', `Actividad ${esEdicion ? 'actualizada' : 'publicada'} correctamente`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Error desconocido';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  if (cargando) return <View style={styles.centered}><ActivityIndicator size="large" color="#1a237e" /></View>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Tipo de publicación *</Text>
      <View style={styles.tiposRow}>
        {TIPOS.map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tipoOption, tipo === t && styles.tipoSelected]}
            onPress={() => setTipo(t)}
          >
            <Text style={styles.tipoIcono}>{TIPO_ICONOS[t]}</Text>
            <Text style={[styles.tipoText, tipo === t && styles.tipoSelectedText]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Título *</Text>
      <TextInput
        style={styles.input}
        value={titulo}
        onChangeText={setTitulo}
        placeholder="Festival de primavera..."
        autoCapitalize="sentences"
      />

      <Text style={styles.label}>Descripción</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={descripcion}
        onChangeText={setDescripcion}
        placeholder="Detalles del evento o aviso..."
        multiline
        numberOfLines={4}
      />

      <Text style={styles.label}>Fecha (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        value={fecha}
        onChangeText={setFecha}
        placeholder="2024-05-19"
        keyboardType="numeric"
      />

      <TouchableOpacity
        style={[styles.btnGuardar, loading && styles.btnDisabled]}
        onPress={handleGuardar}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.btnGuardarText}>{esEdicion ? 'Guardar cambios' : 'Publicar actividad'}</Text>
        }
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 20, paddingBottom: 40 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8, marginTop: 16 },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 14, fontSize: 15, borderWidth: 1.5, borderColor: '#ddd', color: '#333' },
  textArea: { height: 100, textAlignVertical: 'top' },
  tiposRow: { flexDirection: 'row', gap: 8 },
  tipoOption: { flex: 1, borderRadius: 12, padding: 12, borderWidth: 1.5, borderColor: '#ddd', backgroundColor: '#fff', alignItems: 'center' },
  tipoSelected: { backgroundColor: '#1a237e', borderColor: '#1a237e' },
  tipoIcono: { fontSize: 22, marginBottom: 4 },
  tipoText: { fontSize: 12, fontWeight: '600', color: '#555' },
  tipoSelectedText: { color: '#fff' },
  btnGuardar: { backgroundColor: '#1a237e', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 28 },
  btnDisabled: { backgroundColor: '#9fa8da' },
  btnGuardarText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});