import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import usePageTitle from '../../hooks/usePageTitle';
import {
  User,
  Plus,
  Edit2,
  Trash2,
  X,
  Loader2,
  AlertTriangle,
  ShieldCheck,
  CalendarDays,
  Clock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { formatDateTime } from '../../utils/format';
import { isValidEmail } from '../../utils/validation';

function fullName(admin) {
  return [admin?.name, admin?.surname].filter(Boolean).join(' ').trim();
}

export default function UsersAdmin() {
  usePageTitle('Usuarios administradores');
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modales
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [deleteConfirmAdmin, setDeleteConfirmAdmin] = useState(null);

  // Formulario
  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { user, checkAuth } = useAuth();
  const { addToast } = useToast();

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/users');
      const list = Array.isArray(data) ? data : [];
      setAdmins(list);
    } catch {
      addToast('Error al cargar los administradores', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const isCurrentUser = (admin) => String(admin?.id) === String(user?.id);
  const canDeleteAdmin = (admin) => admins.length > 1 && !isCurrentUser(admin);

  const openCreateModal = () => {
    setEditingAdmin(null);
    setFormData({ name: '', surname: '', phone: '', email: '', password: '', confirmPassword: '' });
    setFormErrors({});
    setShowPassword(false);
    setModalOpen(true);
  };

  const openEditModal = (admin) => {
    setEditingAdmin(admin);
    setFormData({
      name: admin.name || '',
      surname: admin.surname || '',
      phone: admin.phone || '',
      email: admin.email || '',
      password: '',
      confirmPassword: '',
    });
    setFormErrors({});
    setShowPassword(false);
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    const email = formData.email.trim();
    const passwordProvided = formData.password.length > 0;
    const confirmProvided = formData.confirmPassword.length > 0;

    if (!formData.name.trim()) {
      errs.name = 'El nombre es obligatorio';
    }

    if (!formData.surname.trim()) {
      errs.surname = 'El apellido es obligatorio';
    }

    if (!formData.phone.trim()) {
      errs.phone = 'El teléfono es obligatorio';
    } else if (!/^[0-9+()\-./\s]+$/.test(formData.phone.trim())) {
      errs.phone = 'El teléfono tiene un formato inválido';
    }

    if (!email) {
      errs.email = 'El email es obligatorio';
    } else if (!isValidEmail(email)) {
      errs.email = 'El email no es válido';
    }

    if (!editingAdmin && !passwordProvided) {
      errs.password = 'La contraseña es obligatoria';
    } else if (passwordProvided && formData.password.length < 6) {
      errs.password = 'La contraseña debe tener al menos 6 caracteres';
    }

    if ((passwordProvided || confirmProvided) && formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Las contraseñas no coinciden';
    }

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        surname: formData.surname.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim().toLowerCase(),
      };
      if (formData.password) {
        payload.password = formData.password;
      }

      if (editingAdmin) {
        await api.put(`/api/users/${editingAdmin.id}`, payload);
        if (isCurrentUser(editingAdmin)) {
          await checkAuth();
        }
        addToast('Administrador actualizado correctamente', 'success');
      } else {
        await api.post('/api/users', payload);
        addToast('Administrador creado correctamente', 'success');
      }

      setModalOpen(false);
      loadAdmins();
    } catch (err) {
      addToast(err.message || 'Error al guardar el administrador', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmAdmin || !canDeleteAdmin(deleteConfirmAdmin)) return;

    setDeleting(true);
    try {
      await api.delete(`/api/users/${deleteConfirmAdmin.id}`);
      addToast('Administrador eliminado correctamente', 'success');
      setDeleteConfirmAdmin(null);
      loadAdmins();
    } catch (err) {
      addToast(err.message || 'Error al eliminar el administrador', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Cabecera */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-700 block">
            Usuarios administradores
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            Acceso al panel de gestión
          </h1>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-sm transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span className="sm:hidden">Nuevo</span>
          <span className="hidden sm:inline">Nuevo administrador</span>
        </button>
      </div>

      {/* Resumen */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 flex items-start gap-3 shadow-2xs">
        <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900">
            {admins.length} {admins.length === 1 ? 'administrador' : 'administradores'}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Estas son las cuentas habilitadas para ingresar al panel de gestión.
            No es posible eliminar tu propia cuenta ni dejar el sistema sin usuarios.
          </p>
        </div>
      </div>

      {/* Listado */}
      <div className="md:bg-white md:rounded-2xl md:border md:border-slate-200/80 md:shadow-xs overflow-hidden">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center flex flex-col items-center">
            <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
            <span className="text-xs text-slate-500 mt-2">Cargando administradores...</span>
          </div>
        ) : admins.length > 0 ? (
          <>
            {/* Vista Mobile */}
            <div className="md:hidden space-y-3">
              {admins.map((admin) => {
                const deleteAllowed = canDeleteAdmin(admin);

                return (
                  <div
                    key={admin.id}
                    className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0 mt-0.5">
                          <User className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-sm text-slate-900 leading-snug break-all">
                            {fullName(admin) || admin.email}
                          </h3>
                          <p className="text-[11px] text-slate-400 font-mono truncate">
                            {admin.email}
                          </p>
                          {admin.phone && (
                            <p className="text-[11px] text-slate-500 truncate">{admin.phone}</p>
                          )}
                          {isCurrentUser(admin) && (
                            <span className="text-[10px] font-semibold text-teal-700 uppercase tracking-wide block mt-0.5">
                              Tu usuario
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase shrink-0 bg-teal-100 text-teal-800">
                        Activo
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-1 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
                        Creado: {formatDateTime(admin.createdAt)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        Modificado: {formatDateTime(admin.updatedAt)}
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-1 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => openEditModal(admin)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 text-xs font-semibold transition cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>
                      <button
                        onClick={() => setDeleteConfirmAdmin(admin)}
                        disabled={!deleteAllowed}
                        className={`p-1.5 rounded-lg transition ${
                          deleteAllowed
                            ? 'text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                            : 'text-slate-300 cursor-not-allowed'
                        }`}
                        title={
                          deleteAllowed
                            ? 'Eliminar'
                            : isCurrentUser(admin)
                              ? 'No podés eliminar tu propio usuario'
                              : 'No se puede eliminar al último administrador'
                        }
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Vista Desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Usuario</th>
                    <th className="py-3 px-4">Teléfono</th>
                    <th className="py-3 px-4">Creado</th>
                    <th className="py-3 px-4">Última modificación</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {admins.map((admin) => {
                    const deleteAllowed = canDeleteAdmin(admin);

                    return (
                      <tr key={admin.id} className="hover:bg-slate-50/50 transition">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <User className="w-4 h-4 text-teal-600 shrink-0" />
                            <div className="min-w-0">
                              <span className="block font-bold text-slate-800 break-all">
                                {fullName(admin) || admin.email}
                              </span>
                              <span className="block text-[11px] font-normal text-slate-400 font-mono break-all">
                                {admin.email}
                              </span>
                            </div>
                            {isCurrentUser(admin) && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-teal-100 text-teal-800 uppercase shrink-0">
                                Usted
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{admin.phone || '-'}</td>
                        <td className="py-3.5 px-4 text-slate-500">{formatDateTime(admin.createdAt)}</td>
                        <td className="py-3.5 px-4 text-slate-500">{formatDateTime(admin.updatedAt)}</td>
                        <td className="py-3.5 px-4 text-right space-x-1">
                          <button
                            onClick={() => openEditModal(admin)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-slate-100 transition cursor-pointer"
                            title="Editar"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmAdmin(admin)}
                            disabled={!deleteAllowed}
                            className={`p-1.5 rounded-lg transition ${
                              deleteAllowed
                                ? 'text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                                : 'text-slate-300 cursor-not-allowed'
                            }`}
                            title={
                              deleteAllowed
                                ? 'Eliminar'
                                : isCurrentUser(admin)
                                  ? 'No podés eliminar tu propio usuario'
                                  : 'No se puede eliminar al último administrador'
                            }
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-xs text-slate-400">
            No hay administradores para mostrar.
          </div>
        )}
      </div>

      {/* Modal Crear / Editar */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">
                  {editingAdmin ? 'Editar Administrador' : 'Nuevo Administrador'}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      setFormErrors({ ...formErrors, name: undefined });
                    }}
                    placeholder="Ej: Dario"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 text-sm focus:outline-hidden"
                  />
                  {formErrors.name && (
                    <p className="text-rose-500 mt-1 font-medium">{formErrors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Apellido *
                  </label>
                  <input
                    type="text"
                    value={formData.surname}
                    onChange={(e) => {
                      setFormData({ ...formData, surname: e.target.value });
                      setFormErrors({ ...formErrors, surname: undefined });
                    }}
                    placeholder="Ej: Lencina"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 text-sm focus:outline-hidden"
                  />
                  {formErrors.surname && (
                    <p className="text-rose-500 mt-1 font-medium">{formErrors.surname}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Teléfono *
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => {
                    setFormData({ ...formData, phone: e.target.value });
                    setFormErrors({ ...formErrors, phone: undefined });
                  }}
                  placeholder="+54 9 11 0000-0000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 text-sm focus:outline-hidden"
                />
                {formErrors.phone && (
                  <p className="text-rose-500 mt-1 font-medium">{formErrors.phone}</p>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    setFormErrors({ ...formErrors, email: undefined });
                  }}
                  placeholder="admin@tudominio.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 text-sm focus:outline-hidden"
                />
                {formErrors.email && (
                  <p className="text-rose-500 mt-1 font-medium">{formErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {editingAdmin ? 'Nueva contraseña' : 'Contraseña *'}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => {
                      setFormData({ ...formData, password: e.target.value });
                      setFormErrors({ ...formErrors, password: undefined, confirmPassword: undefined });
                    }}
                    placeholder={editingAdmin ? 'Dejar vacío para mantener la actual' : 'Mínimo 6 caracteres'}
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 text-sm focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                    title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {formErrors.password && (
                  <p className="text-rose-500 mt-1 font-medium">{formErrors.password}</p>
                )}
                {editingAdmin && !formErrors.password && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    Si no se ingresa una contraseña nueva, se conserva la actual.
                  </p>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Repetir contraseña
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => {
                    setFormData({ ...formData, confirmPassword: e.target.value });
                    setFormErrors({ ...formErrors, confirmPassword: undefined });
                  }}
                  placeholder="Repetir contraseña"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 text-sm focus:outline-hidden"
                />
                {formErrors.confirmPassword && (
                  <p className="text-rose-500 mt-1 font-medium">{formErrors.confirmPassword}</p>
                )}
              </div>

              <div className="rounded-xl bg-teal-50 border border-teal-100 p-3 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <p className="text-[11px] text-teal-900 leading-relaxed">
                  Esta cuenta tendrá acceso completo al panel de gestión. Las fechas de creación y
                  última modificación se generan automáticamente y no se pueden editar.
                </p>
              </div>

              {editingAdmin && (
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-[11px] text-slate-500 space-y-1">
                  <p className="flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5" />
                    Creado: {formatDateTime(editingAdmin.createdAt)}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Última modificación: {formatDateTime(editingAdmin.updatedAt)}
                  </p>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal-600 text-white font-bold shadow-md hover:bg-teal-700 transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? 'Guardando...' : editingAdmin ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Eliminar */}
      {deleteConfirmAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-sm w-full p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Eliminar administrador</h3>
                <p className="text-xs text-slate-500 mt-1 break-all">
                  ¿Seguro que querés eliminar a{' '}
                  <strong>{fullName(deleteConfirmAdmin) || deleteConfirmAdmin.email}</strong>?
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              Esta acción no se puede deshacer. El usuario perderá el acceso al panel de gestión.
            </p>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmAdmin(null)}
                className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs shadow-md hover:bg-rose-700 transition disabled:opacity-50 cursor-pointer"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                {deleting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
