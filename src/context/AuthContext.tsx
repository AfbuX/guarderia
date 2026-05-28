// src/context/AuthContext.tsx
// Maneja el estado de autenticación (quién está logueado) en toda la app

import React, { createContext, useState, useEffect, useContext } from 'react';
import { supabase } from '../config/supabase';
import { Perfil, Rol, AuthContextType } from '../types';

// Crear el contexto con un valor por defecto vacío
// El "as AuthContextType" le dice a TypeScript el tipo exacto del contexto
const AuthContext = createContext<AuthContextType>({} as AuthContextType);

// Props del AuthProvider — children es todo lo que está dentro del componente
interface AuthProviderProps {
  children: React.ReactNode;
}

// Este componente envuelve toda la app y provee la info del usuario
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<any | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    checkSession();

    // Escuchar cambios en la autenticación (login/logout)
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event: string, session: any) => {
        if (session?.user) {
          setUser(session.user);
          await fetchPerfil(session.user.id);
        } else {
          setUser(null);
          setPerfil(null);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  // Verificar sesión activa al abrir la app
  const checkSession = async (): Promise<void> => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setUser(session.user);
      await fetchPerfil(session.user.id);
    }
    setLoading(false);
  };

  // Obtener el perfil del usuario desde nuestra tabla Perfiles
  // userId es de tipo string (UUID)
  const fetchPerfil = async (userId: string): Promise<void> => {
    const { data, error } = await supabase
      .from('Perfiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (data) setPerfil(data as Perfil); // "as Perfil" le dice a TS que es de ese tipo
    if (error) console.error('Error cargando perfil:', error);
  };

  // Función de LOGIN
  // Retorna Promise<any> porque Supabase retorna un objeto complejo
  const signIn = async (email: string, password: string): Promise<any> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  };

  // Función de REGISTRO
  // rol tiene un valor por defecto de 'padre' si no se especifica
  const signUp = async (
    email: string,
    password: string,
    nombre: string,
    rol: Rol = 'padre'
  ): Promise<any> => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { nombre, rol },
      },
    });
    if (error) throw error;
    return data;
  };

  // Función de LOGOUT
  const signOut = async (): Promise<void> => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  // Objeto con todos los valores y funciones disponibles en el contexto
  const value: AuthContextType = {
    user,
    perfil,
    loading,
    signIn,
    signUp,
    signOut,
    fetchPerfil,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook personalizado con tipo de retorno explícito
export function useAuth(): AuthContextType {
  return useContext(AuthContext);
}