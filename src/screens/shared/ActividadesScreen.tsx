// src/screens/shared/ActividadesScreen.tsx
import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, RefreshControl, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../context/AuthContext';
import { Actividad, TipoActividad } from '../../types';

const TIPO_CONFIG: Record<TipoActividad, { color: string; icono: string }> = {
  evento: { color: '#e3f2fd', icono: '🎉' },
  aviso: { color: '#fff8e1', icono: '⚠️' },
  actividad: { color: '#e8f5e9', icono: '🎨' },
};

export default function ActividadesScreen({ navigation }: { navigation: any }): React.JSX.Element {
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const { perfil } = useAuth();

  const puedeCrear = perfil?.rol === 'admin' || perfil?.rol === 'guardiana';

  useFocusEffect(
    useCallback(() => { fetchActividades(); }, [])
  );

  const fetchActividades = async (): Promise<void> => {
    setRefreshing(true);
    const { data, error } = await supabase
      .from('Actividades')
      .select('*')
      .order('fecha', { ascending: false })
      .order('created_at', { ascending: false });

    if (data) setActividades(data as Actividad[]);
    if (error) Alert.alert('Error', error.message);
    setRefreshing(false);
  };

  const handleEliminar = (item: Actividad): void => {
    // Solo admin puede eliminar; guardiana solo si es la creadora
    const puedeEliminar =
      perfil?.rol === 'admin' || item.creado_por === perfil?.id;

    if (!puedeEliminar) {
      Alert.alert('Sin permiso', 'Solo puedes eliminar las actividades que tú creaste');
      return;
    }

    Alert.alert('Eliminar actividad', `¿Eliminar "${item.titulo}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('Actividades').delete().eq('id', item.id);
          if (error) Alert.alert('Error', error.message);
          else fetchActividades();
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: Actividad }) => {
    const config = TIPO_CONFIG[item.tipo ?? 'actividad'] ?? TIPO_CONFIG.actividad;
    const esCreador = item.creado_por === perfil?.id || perfil?.rol === 'admin';

    return (
      <View style={[styles.card, { backgroundColor: config.color }]}>
        <View style={styles.cardHeader}>
          <Text style={styles.tipoIcono}>{config.icono}</Text>
          <View style={styles.cardHeaderTexts}>
            <Text style={styles.titulo}>{item.titulo}</Text>
            <Text style={styles.fecha}>{item.fecha ?? 'Sin fecha'}</Text>
          </View>
          {item.tipo && (
            <View style={styles.tipoBadge}>
              <Text style={styles.tipoBadgeText}>{item.tipo.toUpperCase()}</Text>
            </View>
          )}
        </View>
        {item.descripcion && <Text style={styles.descripcion}>{item.descripcion}</Text>}
        {/* Botones de acción: solo para quien puede crear/editar */}
        {puedeCrear && esCreador && (
          <View style={styles.acciones}>
            <TouchableOpacity
              style={styles.btnEditar}
              onPress={() => navigation.navigate('ActividadForm', { actividadId: item.id })}
            >
              <Text style={styles.btnEditarText}>✏️ Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.btnEliminar}
              onPress={() => handleEliminar(item)}
            >
              <Text style={styles.btnEliminarText}>🗑️ Eliminar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.contador}>{actividades.length} actividad(es)</Text>
        {puedeCrear && (
          <TouchableOpacity
            style={styles.btnNuevo}
            onPress={() => navigation.navigate('ActividadForm', {})}
          >
            <Text style={styles.btnNuevoText}>+ Nueva</Text>
          </TouchableOpacity>
        )}
      </View>
      <FlatList
        data={actividades}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchActividades} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📢</Text>
            <Text style={styles.emptyText}>No hay actividades publicadas</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  contador: { fontSize: 13, color: '#666' },
  btnNuevo: { backgroundColor: '#1a237e', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  btnNuevoText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  card: { borderRadius: 14, padding: 14, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 8 },
  tipoIcono: { fontSize: 28 },
  cardHeaderTexts: { flex: 1 },
  titulo: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 2 },
  fecha: { fontSize: 12, color: '#666' },
  tipoBadge: { backgroundColor: 'rgba(0,0,0,0.08)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  tipoBadgeText: { fontSize: 10, fontWeight: '700', color: '#444' },
  descripcion: { fontSize: 14, color: '#555', lineHeight: 20 },
  acciones: { flexDirection: 'row', gap: 8, marginTop: 12 },
  btnEditar: { backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 7 },
  btnEditarText: { fontSize: 13, fontWeight: '700', color: '#1a237e' },
  btnEliminar: { backgroundColor: 'rgba(239,83,80,0.12)', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 7 },
  btnEliminarText: { fontSize: 13, fontWeight: '700', color: '#c62828' },
  empty: { alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 8 },
  emptyText: { color: '#999', fontSize: 14 },
});