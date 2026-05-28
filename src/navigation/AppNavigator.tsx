// // src/navigation/AppNavigator.tsx
// // Controla qué pantallas se muestran según si el usuario está logueado y su rol

// import React from 'react';
// import { NavigationContainer } from '@react-navigation/native';
// import { createStackNavigator } from '@react-navigation/stack';

// import { useAuth } from '../context/AuthContext';
// import LoadingScreen from '../components/LoadingScreen';
// import LoginScreen from '../screens/LoginScreen';
// import RegisterScreen from '../screens/RegisterScreen';
// import AdminDashboard from '../screens/admin/AdminDashboard';
// import GuardianaDashboard from '../screens/guardiana/GuardianaDashboard';
// import PadreDashboard from '../screens/padre/PadreDashboard';

// // Tipos para los parámetros de cada stack de navegación
// // undefined significa que esa pantalla no recibe parámetros extra
// type AuthStackParamList = {
//   Login: undefined;
//   Register: undefined;
// };

// type AdminStackParamList = {
//   AdminDashboard: undefined;
// };

// type GuardianaStackParamList = {
//   GuardianaDashboard: undefined;
// };

// type PadreStackParamList = {
//   PadreDashboard: undefined;
// };

// // Crear los navegadores con sus tipos
// const AuthStack = createStackNavigator<AuthStackParamList>();
// const AdminStack = createStackNavigator<AdminStackParamList>();
// const GuardianaStack = createStackNavigator<GuardianaStackParamList>();
// const PadreStack = createStackNavigator<PadreStackParamList>();

// // Pantallas para usuarios NO autenticados
// function AuthNavigator(): React.JSX.Element {
//   return (
//     <AuthStack.Navigator screenOptions={{ headerShown: false }}>
//       <AuthStack.Screen name="Login" component={LoginScreen} />
//       <AuthStack.Screen name="Register" component={RegisterScreen} />
//     </AuthStack.Navigator>
//   );
// }

// // Pantallas para el ADMIN
// function AdminNavigator(): React.JSX.Element {
//   return (
//     <AdminStack.Navigator screenOptions={{ headerShown: false }}>
//       <AdminStack.Screen name="AdminDashboard" component={AdminDashboard} />
//     </AdminStack.Navigator>
//   );
// }

// // Pantallas para la GUARDIANA
// function GuardianaNavigator(): React.JSX.Element {
//   return (
//     <GuardianaStack.Navigator screenOptions={{ headerShown: false }}>
//       <GuardianaStack.Screen name="GuardianaDashboard" component={GuardianaDashboard} />
//     </GuardianaStack.Navigator>
//   );
// }

// // Pantallas para el PADRE
// function PadreNavigator(): React.JSX.Element {
//   return (
//     <PadreStack.Navigator screenOptions={{ headerShown: false }}>
//       <PadreStack.Screen name="PadreDashboard" component={PadreDashboard} />
//     </PadreStack.Navigator>
//   );
// }

// // Componente principal que decide qué mostrar
// export default function AppNavigator(): React.JSX.Element {
//   const { user, perfil, loading } = useAuth();

//   // Mientras verificamos la sesión, mostrar pantalla de carga
//   if (loading) return <LoadingScreen />;

//   return (
//     <NavigationContainer>
//       {!user ? (
//         // No hay usuario logueado → mostrar Login
//         <AuthNavigator />
//       ) : perfil?.rol === 'admin' ? (
//         // Rol admin → Panel de administrador
//         <AdminNavigator />
//       ) : perfil?.rol === 'guardiana' ? (
//         // Rol guardiana → Panel de guardiana
//         <GuardianaNavigator />
//       ) : (
//         // Rol padre (o cualquier otro) → Panel de padre
//         <PadreNavigator />
//       )}
//     </NavigationContainer>
//   );
// }

// src/navigation/AppNavigator.tsx

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import { useAuth } from '../context/AuthContext';
import LoadingScreen from '../components/LoadingScreen';

// Auth
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';

// Admin
import AdminDashboard from '../screens/admin/AdminDashboard';
import UsuariosScreen from '../screens/admin/UsuariosScreen';
import UsuarioFormScreen from '../screens/admin/UsuarioFormScreen';

// Guardiana
import GuardianaDashboard from '../screens/guardiana/GuardianaDashboard';
import BitacoraFormScreen from '../screens/guardiana/BitacoraFormScreen';

// Padre
import PadreDashboard from '../screens/padre/PadreDashboard';
import BabyFormScreen from '../screens/padre/BabyFormScreen';

// Shared (pantallas compartidas entre roles)
import BabiesScreen from '../screens/shared/BabiesScreen';
import BitacoraScreen from '../screens/shared/BitacoraScreen';
import ActividadesScreen from '../screens/shared/ActividadesScreen';
import ActividadFormScreen from '../screens/shared/ActividadFormScreen';

// Tipos de parámetros por stack
type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

type AdminStackParamList = {
  AdminDashboard: undefined;
  Usuarios: undefined;
  UsuarioForm: { perfilId?: string }; // perfilId opcional: si viene = editar, si no = crear
  Babies: undefined;
  BabyForm: { babyId?: number };
  Bitacora: undefined;
  BitacoraForm: { bitacoraId?: number; babyIdParam?: number };
  Actividades: undefined;
  ActividadForm: { actividadId?: number };
};

type GuardianaStackParamList = {
  GuardianaDashboard: undefined;
  Babies: undefined;
  Bitacora: undefined;
  BitacoraForm: { bitacoraId?: number; babyIdParam?: number };
  Actividades: undefined;
  ActividadForm: { actividadId?: number };
};

type PadreStackParamList = {
  PadreDashboard: undefined;
  BabyForm: { babyId?: number };
  Bitacora: undefined;
  Actividades: undefined;
};

const AuthStack = createStackNavigator<AuthStackParamList>();
const AdminStack = createStackNavigator<AdminStackParamList>();
const GuardianaStack = createStackNavigator<GuardianaStackParamList>();
const PadreStack = createStackNavigator<PadreStackParamList>();

// Opciones de header reutilizables con el estilo del proyecto
const headerOptions = {
  headerStyle: { backgroundColor: '#1a237e' },
  headerTintColor: '#fff',
  headerTitleStyle: { fontWeight: '700' as const },
};

function AuthNavigator(): React.JSX.Element {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function AdminNavigator(): React.JSX.Element {
  return (
    <AdminStack.Navigator screenOptions={headerOptions}>
      <AdminStack.Screen
        name="AdminDashboard"
        component={AdminDashboard}
        options={{ headerShown: false }}
      />
      <AdminStack.Screen name="Usuarios" component={UsuariosScreen} options={{ title: '👥 Usuarios' }} />
      <AdminStack.Screen name="UsuarioForm" component={UsuarioFormScreen} options={{ title: 'Usuario' }} />
      <AdminStack.Screen name="Babies" component={BabiesScreen} options={{ title: '👶 Bebés' }} />
      <AdminStack.Screen name="BabyForm" component={BabyFormScreen} options={{ title: 'Bebé' }} />
      <AdminStack.Screen name="Bitacora" component={BitacoraScreen} options={{ title: '📋 Bitácoras' }} />
      <AdminStack.Screen name="BitacoraForm" component={BitacoraFormScreen} options={{ title: 'Bitácora' }} />
      <AdminStack.Screen name="Actividades" component={ActividadesScreen} options={{ title: '📢 Actividades' }} />
      <AdminStack.Screen name="ActividadForm" component={ActividadFormScreen} options={{ title: 'Actividad' }} />
    </AdminStack.Navigator>
  );
}

function GuardianaNavigator(): React.JSX.Element {
  return (
    <GuardianaStack.Navigator screenOptions={headerOptions}>
      <GuardianaStack.Screen
        name="GuardianaDashboard"
        component={GuardianaDashboard}
        options={{ headerShown: false }}
      />
      <GuardianaStack.Screen name="Babies" component={BabiesScreen} options={{ title: '👶 Bebés' }} />
      <GuardianaStack.Screen name="Bitacora" component={BitacoraScreen} options={{ title: '📋 Bitácoras' }} />
      <GuardianaStack.Screen name="BitacoraForm" component={BitacoraFormScreen} options={{ title: 'Bitácora' }} />
      <GuardianaStack.Screen name="Actividades" component={ActividadesScreen} options={{ title: '📢 Actividades' }} />
      <GuardianaStack.Screen name="ActividadForm" component={ActividadFormScreen} options={{ title: 'Actividad' }} />
    </GuardianaStack.Navigator>
  );
}

function PadreNavigator(): React.JSX.Element {
  return (
    <PadreStack.Navigator screenOptions={headerOptions}>
      <PadreStack.Screen
        name="PadreDashboard"
        component={PadreDashboard}
        options={{ headerShown: false }}
      />
      <PadreStack.Screen name="BabyForm" component={BabyFormScreen} options={{ title: 'Mi Bebé' }} />
      <PadreStack.Screen name="Bitacora" component={BitacoraScreen} options={{ title: '📋 Bitácoras' }} />
      <PadreStack.Screen name="Actividades" component={ActividadesScreen} options={{ title: '📢 Actividades' }} />
    </PadreStack.Navigator>
  );
}

export default function AppNavigator(): React.JSX.Element {
  const { user, perfil, loading } = useAuth();
  if (loading) return <LoadingScreen />;

  return (
    <NavigationContainer>
      {!user ? (
        <AuthNavigator />
      ) : perfil?.rol === 'admin' ? (
        <AdminNavigator />
      ) : perfil?.rol === 'guardiana' ? (
        <GuardianaNavigator />
      ) : (
        <PadreNavigator />
      )}
    </NavigationContainer>
  );
}