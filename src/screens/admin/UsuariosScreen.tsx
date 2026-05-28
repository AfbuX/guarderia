// src/screens/admin/UsuariosScreen.tsx
// Lista todos los usuarios — solo el admin puede acceder
import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, RefreshControl, TextInput,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../config/supabase';
import { Perfil, Rol } from '../../types';

const ROL_COLORES: Record<Rol, string> = {
  admin: '#e8eaf6',
  guardiana: '#e8f5e9',
  padre: '#fff3e0',
};

const ROL_BADGE: Record<Rol, string> = {
  admin: '#1a237e',
  guardiana: '#388e3c',
  padre: '#e65100',
};

export default function UsuariosScreen({ navigation }: { navigation: any }): React.JSX.Element {
  const [perfiles, setPerfiles] = useState<Perfil[]>([]);
  const [filtro, setFiltro] = useState<string>('');
  const [refreshing, setRefreshing] = useState<boolean>(false);

  useFocusEffect(
    useCallback(() => { fetchPerfiles(); }, [])
  );

  const fetchPerfiles = async (): Promise<void> => {
    setRefreshing(true);
    const { data, error } = await supabase
      .from('Perfiles')
      .select('*')
      .order('nombre');
    if (data) setPerfiles(data as Perfil[]);
    if (error) Alert.alert('Error', error.message);
    setRefreshing(false);
  };

  const toggleActivo = async (perfil: Perfil): Promise<void> => {
    Alert.alert(
      perfil.activo ? 'Desactivar usuario' : 'Activar usuario',
      `¿${perfil.activo ? 'Desactivar' : 'Activar'} a ${perfil.nombre}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          style: perfil.activo ? 'destructive' : 'default',
          onPress: async () => {
            const { error } = await supabase
              .from('Perfiles')
              .update({ activo: !perfil.activo })
              .eq('id', perfil.id);
            if (error) Alert.alert('Error', error.message);
            else fetchPerfiles();
          },
        },
      ]
    );
  };

  // Filtrar por nombre o email según lo que el usuario escribe
  const perfilesFiltrados = perfiles.filter((p) =>
    p.nombre.toLowerCase().includes(filtro.toLowerCase()) ||
    (p.email ?? '').toLowerCase().includes(filtro.toLowerCase())
  );

  const renderItem = ({ item }: { item: Perfil }) => (
    <View style={[styles.card, { backgroundColor: ROL_COLORES[item.rol] }, !item.activo && styles.cardInactivo]}>
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <Text style={styles.nombre}>{item.nombre}</Text>
          <View style={[styles.rolBadge, { backgroundColor: ROL_BADGE[item.rol] }]}>
            <Text style={styles.rolText}>{item.rol.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.email}>{item.email ?? 'Sin email'}</Text>
        <Text style={styles.telefono}>{item.telefono ?? 'Sin teléfono'}</Text>
        {!item.activo && <Text style={styles.inactivoText}>⚠️ Usuario inactivo</Text>}
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.btnEdit}
          onPress={() => navigation.navigate('UsuarioForm', { perfilId: item.id })}
        >
          <Text style={styles.btnEditText}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btnToggle, { backgroundColor: item.activo ? '#ffcdd2' : '#c8e6c9' }]}
          onPress={() => toggleActivo(item)}
        >
          <Text style={styles.btnToggleText}>{item.activo ? '🔴' : '🟢'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        value={filtro}
        onChangeText={setFiltro}
        placeholder="🔍 Buscar por nombre o email..."
        placeholderTextColor="#999"
      />
      <View style={styles.statsRow}>
        <Text style={styles.statsText}>{perfilesFiltrados.length} usuario(s)</Text>
        <TouchableOpacity
          style={styles.btnNuevo}
          onPress={() => navigation.navigate('UsuarioForm', {})}
        >
          <Text style={styles.btnNuevoText}>+ Nuevo usuario</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={perfilesFiltrados}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchPerfiles} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No se encontraron usuarios</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  search: { backgroundColor: '#fff', borderRadius: 10, padding: 12, fontSize: 14, marginBottom: 12, borderWidth: 1.5, borderColor: '#ddd' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  statsText: { fontSize: 13, color: '#666' },
  btnNuevo: { backgroundColor: '#1a237e', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  btnNuevoText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  card: { borderRadius: 12, padding: 14, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between' },
  cardInactivo: { opacity: 0.6 },
  cardBody: { flex: 1 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  nombre: { fontSize: 16, fontWeight: '700', color: '#333', flex: 1 },
  rolBadge: { borderRadius: 5, paddingHorizontal: 8, paddingVertical: 2 },
  rolText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  email: { fontSize: 13, color: '#555', marginBottom: 2 },
  telefono: { fontSize: 12, color: '#888' },
  inactivoText: { fontSize: 12, color: '#e65100', marginTop: 4, fontWeight: '600' },
  cardActions: { gap: 8, justifyContent: 'center' },
  btnEdit: { backgroundColor: '#e3f2fd', borderRadius: 8, padding: 8, alignItems: 'center' },
  btnEditText: { fontSize: 18 },
  btnToggle: { borderRadius: 8, padding: 8, alignItems: 'center' },
  btnToggleText: { fontSize: 18 },
  empty: { alignItems: 'center', padding: 40 },
  emptyText: { color: '#999', fontSize: 14 },
});