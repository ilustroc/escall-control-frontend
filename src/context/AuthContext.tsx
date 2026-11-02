import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { storage } from '../services/storage';

interface AuthContextType {
  currentUser: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  login: (email: string, password?: string) => { success: boolean; error?: string };
  logout: () => void;
  switchRole: (newRole: UserRole) => void;
  hasRole: (allowedRoles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('escall_current_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    // Default demo user: Supervisor (el rol más evaluado en el informe)
    const users = storage.getUsers();
    return users.find(u => u.role === 'supervisor') || users[0] || null;
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('escall_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('escall_current_user');
    }
  }, [currentUser]);

  const login = (email: string, _password?: string) => {
    const users = storage.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) {
      return { success: false, error: 'Usuario no encontrado. Utilice las cuentas demostrativas.' };
    }
    if (user.status === 'inactivo') {
      return { success: false, error: 'El usuario se encuentra inactivo. Contacte al Administrador.' };
    }
    setCurrentUser(user);
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const switchRole = (newRole: UserRole) => {
    const users = storage.getUsers();
    const targetUser = users.find(u => u.role === newRole && u.status === 'activo');
    if (targetUser) {
      setCurrentUser(targetUser);
    }
  };

  const hasRole = (allowedRoles: UserRole[]): boolean => {
    if (!currentUser) return false;
    return allowedRoles.includes(currentUser.role);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role: currentUser?.role || 'supervisor',
        isAuthenticated: !!currentUser,
        login,
        logout,
        switchRole,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
};
