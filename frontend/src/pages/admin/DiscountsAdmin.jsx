import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import usePageTitle from '../../hooks/usePageTitle';
import {
  Percent,
  Plus,
  Edit2,
  Trash2,
  X,
  Loader2,
  AlertTriangle,
  Power,
  PowerOff,
  Calendar,
} from 'lucide-react';
import { formatCurrency, formatDate, toDateInput } from '../../utils/format';

export default function DiscountsAdmin() {
  usePageTitle('Descuentos');
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'percent',
    value: '',
    validFrom: '',
    validTo: '',
    isEnabled: true,
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { addToast } = useToast();

  const loadDiscounts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/discounts');
      if (Array.isArray(data)) {
        setDiscounts(data);
      }
    } catch {
      addToast('Error al cargar descuentos', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadDiscounts();
  }, [loadDiscounts]);

  const formatValidity = (val) => (val ? formatDate(val) : 'Sin límite');

  const openCreateModal = () => {
    setEditingDiscount(null);
    setFormData({
      name: '',
      type: 'percent',
      value: '',
      validFrom: '',
      validTo: '',
      isEnabled: true,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (disc) => {
    setEditingDiscount(disc);
    setFormData({
      name: disc.name || '',
      type: disc.type || 'percent',
      value: disc.value !== undefined ? String(disc.value) : '',
      validFrom: toDateInput(disc.validFrom),
      validTo: toDateInput(disc.validTo),
      isEnabled: disc.isEnabled !== false,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) {
      errs.name = 'El nombre del descuento es obligatorio';
    }
    const numVal = Number(formData.value);
    if (formData.value === '' || Number.isNaN(numVal)) {
      errs.value = 'Ingresá un valor numérico válido';
    } else if (formData.type === 'percent' && (numVal < 1 || numVal > 100)) {
      errs.value = 'El porcentaje debe estar entre 1 y 100';
    } else if (formData.type === 'amount' && numVal < 0) {
      errs.value = 'El monto no puede ser negativo';
    }
    if (formData.validFrom && formData.validTo && formData.validFrom > formData.validTo) {
      errs.validTo = 'La fecha de fin no puede ser anterior al inicio';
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
        type: formData.type,
        value: Number(formData.value),
        isEnabled: formData.isEnabled,
        validFrom: formData.validFrom || null,
        validTo: formData.validTo || null,
      };

      if (editingDiscount) {
        await api.put(`/api/discounts/${editingDiscount.id}`, payload);
        addToast('Descuento actualizado correctamente', 'success');
      } else {
        await api.post('/api/discounts', payload);
        addToast('Descuento creado con éxito', 'success');
      }

      setModalOpen(false);
      loadDiscounts();
    } catch (err) {
      addToast(err.message || 'Error al guardar el descuento', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (disc) => {
    try {
      await api.put(`/api/discounts/${disc.id}`, { isEnabled: !disc.isEnabled });
      addToast(
        `Descuento ${!disc.isEnabled ? 'activado' : 'pausado'} correctamente`,
        'info'
      );
      loadDiscounts();
    } catch (err) {
      addToast(err.message || 'Error al cambiar estado', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await api.delete(`/api/discounts/${deleteConfirm.id}`);
      addToast('Descuento eliminado', 'success');
      setDeleteConfirm(null);
      loadDiscounts();
    } catch (err) {
      addToast(err.message || 'Error al eliminar el descuento', 'error');
    }
  };

  const activeCount = discounts.filter((d) => d.isEnabled !== false).length;
  const percentCount = discounts.filter((d) => d.type === 'percent').length;
  const amountCount = discounts.filter((d) => d.type === 'amount').length;

  const filteredDiscounts = discounts.filter((d) => {
    if (filterMode === 'active') return d.isEnabled !== false;
    if (filterMode === 'percent') return d.type === 'percent';
    if (filterMode === 'amount') return d.type === 'amount';
    return true;
  });

  const formatValueLabel = (d) =>
    d.type === 'percent'
      ? `${d.value}% OFF`
      : `-${formatCurrency(d.value)}`;

  return (
    <div className="space-y-5 pb-12">
      {/* Cabecera */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-700 block">
            Descuentos
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            Listado y administración
          </h1>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-sm transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span className="sm:hidden">Nuevo</span>
          <span className="hidden sm:inline">Nuevo descuento</span>
        </button>
      </div>

      {/* Resumen Interactivo */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => setFilterMode('all')}
          className={`text-left p-3 sm:p-3.5 rounded-xl border transition cursor-pointer ${
            filterMode === 'all'
              ? 'bg-white border-slate-900 ring-1 ring-slate-900 shadow-2xs'
              : 'bg-white/80 border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] font-semibold text-slate-500 block">Total</span>
          <span className="text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums mt-0.5 block">
            {discounts.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilterMode((prev) => (prev === 'active' ? 'all' : 'active'))}
          className={`text-left p-3 sm:p-3.5 rounded-xl border transition cursor-pointer ${
            filterMode === 'active'
              ? 'bg-white border-emerald-600 ring-1 ring-emerald-600 shadow-2xs'
              : 'bg-white/80 border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Activos
          </span>
          <span className="text-lg sm:text-xl font-extrabold text-emerald-700 tabular-nums mt-0.5 block">
            {activeCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilterMode((prev) => (prev === 'percent' ? 'all' : 'percent'))}
          className={`text-left p-3 sm:p-3.5 rounded-xl border transition cursor-pointer ${
            filterMode === 'percent'
              ? 'bg-white border-teal-600 ring-1 ring-teal-600 shadow-2xs'
              : 'bg-white/80 border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] font-semibold text-slate-500 block">Porcentaje (%)</span>
          <span className="text-lg sm:text-xl font-extrabold text-teal-700 tabular-nums mt-0.5 block">
            {percentCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilterMode((prev) => (prev === 'amount' ? 'all' : 'amount'))}
          className={`text-left p-3 sm:p-3.5 rounded-xl border transition cursor-pointer ${
            filterMode === 'amount'
              ? 'bg-white border-cyan-600 ring-1 ring-cyan-600 shadow-2xs'
              : 'bg-white/80 border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] font-semibold text-slate-500 block">Monto fijo ($)</span>
          <span className="text-lg sm:text-xl font-extrabold text-cyan-700 tabular-nums mt-0.5 block">
            {amountCount}
          </span>
        </button>
      </div>

      {/* Listado */}
      <div className="md:bg-white md:rounded-2xl md:border md:border-slate-200/80 md:shadow-xs overflow-hidden">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center flex flex-col items-center">
            <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
            <span className="text-xs text-slate-500 mt-2">Cargando descuentos...</span>
          </div>
        ) : filteredDiscounts.length > 0 ? (
          <>
            {/* Vista Mobile */}
            <div className="md:hidden space-y-3">
              {filteredDiscounts.map((disc) => (
                <div
                  key={disc.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
                        <Percent className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-slate-900 leading-snug">
                          {disc.name}
                        </h3>
                        <span className="inline-block mt-1 text-[11px] font-extrabold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                          {formatValueLabel(disc)}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleActive(disc)}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 cursor-pointer ${
                        disc.isEnabled !== false
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {disc.isEnabled !== false ? (
                        <Power className="w-3 h-3" />
                      ) : (
                        <PowerOff className="w-3 h-3" />
                      )}
                      <span>{disc.isEnabled !== false ? 'Activo' : 'Pausado'}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {formatValidity(disc.validFrom)} → {formatValidity(disc.validTo)}
                    </span>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => openEditModal(disc)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 text-xs font-semibold transition cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(disc)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Vista Desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Descuento</th>
                    <th className="py-3 px-4">Beneficio</th>
                    <th className="py-3 px-4">Vigencia</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredDiscounts.map((disc) => (
                    <tr key={disc.id} className="hover:bg-slate-50/50 transition">
                      <td className="py-3.5 px-4">
                        <span className="flex items-center gap-2.5 font-bold text-slate-800">
                          <Percent className="w-4 h-4 text-red-600 shrink-0" />
                          <span>{disc.name}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-[11px] font-extrabold text-red-600 bg-red-50 px-2.5 py-1 rounded-md">
                          {formatValueLabel(disc)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                        {formatValidity(disc.validFrom)} → {formatValidity(disc.validTo)}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleActive(disc)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition cursor-pointer ${
                            disc.isEnabled !== false
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                          }`}
                        >
                          {disc.isEnabled !== false ? (
                            <Power className="w-3 h-3" />
                          ) : (
                            <PowerOff className="w-3 h-3" />
                          )}
                          <span>{disc.isEnabled !== false ? 'Activo' : 'Pausado'}</span>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1">
                        <button
                          onClick={() => openEditModal(disc)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-slate-100 transition cursor-pointer"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(disc)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-xs text-slate-400">
            No hay descuentos registrados con este filtro.
          </div>
        )}
      </div>

      {/* Modal Crear / Editar */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">
                {editingDiscount ? 'Editar descuento' : 'Nuevo descuento'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nombre del descuento *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ej: 15% OFF en micropipetas"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 text-sm focus:outline-hidden"
                />
                {formErrors.name && (
                  <p className="text-rose-500 mt-1 font-medium">{formErrors.name}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Tipo *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus:outline-hidden"
                  >
                    <option value="percent">Porcentaje (%)</option>
                    <option value="amount">Monto fijo ($)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Valor *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    placeholder={formData.type === 'percent' ? '15' : '12000'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 text-sm focus:outline-hidden"
                  />
                  {formErrors.value && (
                    <p className="text-rose-500 mt-1 font-medium">{formErrors.value}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Vigente desde
                  </label>
                  <input
                    type="date"
                    value={formData.validFrom}
                    onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Vigente hasta
                  </label>
                  <input
                    type="date"
                    value={formData.validTo}
                    onChange={(e) => setFormData({ ...formData, validTo: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:border-teal-600"
                  />
                  {formErrors.validTo && (
                    <p className="text-rose-500 mt-1 font-medium">{formErrors.validTo}</p>
                  )}
                </div>
              </div>

              <div className="pt-1">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={formData.isEnabled}
                    onChange={(e) => setFormData({ ...formData, isEnabled: e.target.checked })}
                    className="w-4 h-4 rounded text-teal-600"
                  />
                  <span>Descuento activo</span>
                </label>
              </div>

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
                  className="px-5 py-2 rounded-xl bg-teal-600 text-white font-bold shadow-md hover:bg-teal-700 transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Guardando...' : editingDiscount ? 'Guardar cambios' : 'Crear descuento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Confirmación Eliminación */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">¿Eliminar descuento?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Se desvinculará <strong>{deleteConfirm.name}</strong> de los productos asociados.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
