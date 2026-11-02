import React, { useState, useEffect } from 'react';
import { storage } from '../services/storage';
import { User, UserRole } from '../types';
import { isApiEnabled, adminApi } from '../services/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import {
  Users,
  UserPlus,
  ShieldCheck,
  Edit,
  Power,
  CheckCircle2,
  AlertCircle,
  Lock,
} from 'lucide-react';

export const UsersAdmin: React.FC = () => {
  const [users, setUsers] = useState<User[]>(() => storage.getUsers());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('supervisor');
  const [advisorId, setAdvisorId] = useState<string>('adv-01');
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (isApiEnabled()) {
      adminApi.getUsers().then(res => {
        if (res.data) setUsers(res.data);
      }).catch(console.warn);
    }
  }, []);

  const allAdvisors = storage.getAdvisors();

  const openCreateModal = () => {
    setEditingUser(null);
    setName('');
    setEmail('');
    setRole('supervisor');
    setAdvisorId('adv-01');
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (u: User) => {
    setEditingUser(u);
    setName(u.name);
    setEmail(u.email);
    setRole(u.role);
    setAdvisorId(u.advisorId || 'adv-01');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setFormError('El nombre completo y correo corporativo son obligatorios.');
      return;
    }

    if (isApiEnabled()) {
      const roleMap: Record<string, number> = { administrador: 1, supervisor: 2, analista: 3, asesor: 4 };
      const roleId = roleMap[role] || 4;
      const advNum = role === 'asesor' ? parseInt(advisorId.replace('adv-', ''), 10) || 1 : undefined;

      const p = editingUser
        ? adminApi.updateUser(editingUser.id, {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            role_id: roleId,
            advisor_id: advNum,
          })
        : adminApi.createUser({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: 'Password2026*',
            role_id: roleId,
            advisor_id: advNum,
            active: true,
          });

      p.then(() => adminApi.getUsers().then(res => setUsers(res.data)))
       .catch(err => setFormError(err.message));
      setIsModalOpen(false);
      setFeedback(`Usuario ${editingUser ? 'actualizado' : 'creado'} exitosamente.`);
      setTimeout(() => setFeedback(null), 3000);
      return;
    }

    if (editingUser) {
      const updated: User = {
        ...editingUser,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        advisorId: role === 'asesor' ? advisorId : undefined,
      };
      storage.saveUser(updated);
      setFeedback(`Usuario "${updated.name}" actualizado correctamente.`);
    } else {
      const newUser: User = {
        id: `usr-${Date.now()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        advisorId: role === 'asesor' ? advisorId : undefined,
        status: 'activo',
        lastLogin: 'Nunca',
      };
      storage.saveUser(newUser);
      setFeedback(`Usuario "${newUser.name}" creado con Ã©xito.`);
    }

    setUsers(storage.getUsers());
    setIsModalOpen(false);
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleToggleStatus = (u: User) => {
    if (isApiEnabled()) {
      adminApi.toggleUserStatus(u.id).then(() => {
        adminApi.getUsers().then(res => setUsers(res.data));
        setFeedback(`Estado de "${u.name}" modificado.`);
        setTimeout(() => setFeedback(null), 3000);
      }).catch(console.warn);
      return;
    }
    storage.toggleUserStatus(u.id);
    setUsers(storage.getUsers());
    setFeedback(`Estado de "${u.name}" modificado a ${u.status === 'activo' ? 'inactivo' : 'activo'}.`);
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Usuarios
            </h1>
            <Badge variant="default">Administrador</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            GestiÃ³n de cuentas, roles y estados de acceso
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={openCreateModal}
          leftIcon={<UserPlus className="w-4 h-4" />}
        >
          Nuevo usuario
        </Button>
      </div>

      {feedback && (
        <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center gap-2 text-xs text-emerald-800 font-medium animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Cuentas Registradas en el Sistema ({users.length})</CardTitle>
          <CardDescription>
            Los cambios de rol y estado surten efecto de manera inmediata en la sesiÃ³n del usuario
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Usuario / Nombre</th>
                  <th className="py-3 px-4">Correo Corporativo</th>
                  <th className="py-3 px-4 text-center">Rol Asignado</th>
                  <th className="py-3 px-4 text-center">Estado</th>
                  <th className="py-3 px-4">Ãšltimo Acceso</th>
                  <th className="py-3 px-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {u.name}
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-mono">
                      {u.email}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="capitalize font-semibold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full text-[11px] border border-slate-200">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {u.status === 'activo' ? (
                        <Badge variant="success" size="sm">Activo</Badge>
                      ) : (
                        <Badge variant="danger" size="sm">Inactivo</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono">
                      {u.lastLogin || 'â€”'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-1 text-slate-500 hover:text-blue-600"
                          onClick={() => openEditModal(u)}
                          title="Editar usuario y rol"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`p-1 ${u.status === 'activo' ? 'text-slate-400 hover:text-rose-600' : 'text-emerald-600 hover:text-emerald-700'}`}
                          onClick={() => handleToggleStatus(u)}
                          title={u.status === 'activo' ? 'Desactivar acceso' : 'Activar acceso'}
                        >
                          <Power className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Modal Form */}
      {isModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsModalOpen(false)}
          title={editingUser ? `Editar Usuario: ${editingUser.name}` : 'Crear Nuevo Usuario'}
          description="Define los datos de acceso y el perfil operativo segÃºn la matriz de autorizaciÃ³n."
          maxWidth="md"
        >
          <form onSubmit={handleSave} className="space-y-4">
            {formError && (
              <div className="p-3 bg-rose-50 text-rose-800 rounded-lg border border-rose-200 text-xs">
                {formError}
              </div>
            )}

            <Input
              label="Nombre Completo"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ej. Laura SÃ¡nchez Quispe"
            />

            <Input
              label="Correo Corporativo"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ej. lsanchez@escall.pe"
            />

            <Select
              label="Rol Operativo"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            >
              <option value="supervisor">Supervisor â€” Monitoreo, rendimientos, PDP y alertas</option>
              <option value="analista">Analista â€” Asistente de importaciÃ³n, homologaciÃ³n e historial</option>
              <option value="asesor">Asesor â€” GestiÃ³n de cartera individual, promesas y alertas</option>
              <option value="administrador">Administrador â€” ConfiguraciÃ³n de usuarios y parÃ¡metros</option>
            </Select>

            {role === 'asesor' && (
              <Select
                label="Vincular Asesor Operativo"
                value={advisorId}
                onChange={(e) => setAdvisorId(e.target.value)}
              >
                {allAdvisors.map(adv => (
                  <option key={adv.id} value={adv.id}>
                    {adv.name} ({adv.code} Â· {adv.portfolioName})
                  </option>
                ))}
              </Select>
            )}

            <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
              <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                Cancelar
              </Button>
              <Button variant="primary" size="sm" type="submit">
                {editingUser ? 'Guardar Cambios' : 'Crear Usuario'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
