import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import usePageTitle from '../../hooks/usePageTitle';
import {
  Mail,
  Eye,
  Trash2,
  X,
  Loader2,
  AlertTriangle,
  User,
  Phone,
  Tag,
  Calendar,
  Layers,
  History,
  Send,
  MessageSquare,
} from 'lucide-react';
import { formatDateTime } from '../../utils/format';

const STATUS_LABELS = {
  pending: 'Pendiente',
  read: 'Leída',
  replied: 'Respondida',
  closed: 'Cerrada',
};

const STATUS_BADGE_CLASSES = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  read: 'bg-sky-100 text-sky-800 border-sky-200',
  replied: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  closed: 'bg-slate-200 text-slate-700 border-slate-300',
};

const STATUS_DOT_CLASSES = {
  pending: 'bg-amber-500',
  read: 'bg-sky-500',
  replied: 'bg-emerald-500',
  closed: 'bg-slate-500',
};

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pendiente' },
  { value: 'read', label: 'Leída' },
  { value: 'replied', label: 'Respondida' },
  { value: 'closed', label: 'Cerrada' },
];

const QUICK_COMMENTS = [
  'Se contactó al cliente por teléfono.',
  'Se envió cotización por email.',
  'Falta información para continuar.',
  'El cliente confirmó la compra.',
];

export default function InquiriesAdmin() {
  usePageTitle('Consultas y cotizaciones');
  const [inquiries, setInquiries] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, read: 0, replied: 0, closed: 0 });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('todos');

  // Modales
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [deleteConfirmInquiry, setDeleteConfirmInquiry] = useState(null);

  // Formulario de seguimiento (estado + comentario)
  const [statusForm, setStatusForm] = useState({ status: 'pending', comment: '' });
  const [submittingStatus, setSubmittingStatus] = useState(false);

  const { addToast } = useToast();

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const url =
        filterStatus === 'todos'
          ? '/api/inquiries'
          : `/api/inquiries?status=${filterStatus}`;
      const [dataRes, statsRes] = await Promise.allSettled([
        api.get(url),
        api.get('/api/inquiries/stats'),
      ]);

      if (dataRes.status === 'fulfilled') {
        const data = dataRes.value;
        if (Array.isArray(data)) {
          setInquiries(data);
        } else if (data && Array.isArray(data.items)) {
          setInquiries(data.items);
        } else {
          setInquiries([]);
        }
      }

      if (statsRes.status === 'fulfilled' && statsRes.value) {
        setStats(statsRes.value);
      }
    } catch {
      addToast('Error al cargar consultas', 'error');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, addToast]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const openDetail = (inquiry) => {
    setSelectedInquiry(inquiry);
    setStatusForm({ status: inquiry.status || 'pending', comment: '' });
  };

  const handleSubmitStatus = async (e) => {
    e.preventDefault();

    const comment = statusForm.comment.trim();
    if (!comment) {
      addToast('El comentario es obligatorio', 'error');
      return;
    }

    if (!selectedInquiry) return;

    setSubmittingStatus(true);
    try {
      const updated = await api.patch(`/api/inquiries/${selectedInquiry.id}/status`, {
        status: statusForm.status,
        comment,
      });

      addToast('Seguimiento registrado correctamente', 'success');
      setSelectedInquiry(updated);
      setStatusForm({ status: updated.status || 'pending', comment: '' });
      loadInquiries();
    } catch (err) {
      addToast(err.message || 'Error al registrar el seguimiento', 'error');
    } finally {
      setSubmittingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmInquiry) return;
    try {
      await api.delete(`/api/inquiries/${deleteConfirmInquiry.id}`);
      addToast('Consulta eliminada correctamente', 'success');
      setDeleteConfirmInquiry(null);
      if (selectedInquiry?.id === deleteConfirmInquiry.id) {
        setSelectedInquiry(null);
      }
      loadInquiries();
    } catch (err) {
      addToast(err.message || 'Error al eliminar', 'error');
    }
  };

  const pendingCount = stats.pending ?? 0;
  const readCount = stats.read ?? 0;
  const repliedCount = stats.replied ?? 0;
  const closedCount = stats.closed ?? 0;
  const totalCount = stats.total ?? pendingCount + readCount + repliedCount + closedCount;

  // Historial para el detalle: evento inicial + entradas de seguimiento, más reciente primero
  const history = selectedInquiry
    ? [
        {
          type: 'created',
          createdAt: selectedInquiry.createdAt,
        },
        ...(selectedInquiry.history || []).map((entry) => ({ type: 'status', ...entry })),
      ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    : [];

  const renderStatusBadge = (status) => (
    <span
      className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase shrink-0 border ${STATUS_BADGE_CLASSES[status] || STATUS_BADGE_CLASSES.pending}`}
    >
      {STATUS_LABELS[status] || status || 'Pendiente'}
    </span>
  );

  return (
    <div className="space-y-5 pb-12">
      {/* Cabecera */}
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-700 block">
          Consultas y cotizaciones
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
          Bandeja de entrada
        </h1>
      </div>

      {/* Resumen / Filtros por Estado */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => setFilterStatus('todos')}
          className={`text-left p-3 sm:p-3.5 rounded-xl border transition cursor-pointer ${
            filterStatus === 'todos'
              ? 'bg-white border-slate-900 ring-1 ring-slate-900 shadow-2xs'
              : 'bg-white/80 border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] font-semibold text-slate-500 block">Todas</span>
          <span className="text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums mt-0.5 block">
            {totalCount}
          </span>
        </button>

        {[
          { key: 'pending', label: 'Pendientes', count: pendingCount, active: 'border-amber-500 ring-amber-500', text: 'text-amber-700' },
          { key: 'read', label: 'Leídas', count: readCount, active: 'border-sky-500 ring-sky-500', text: 'text-sky-700' },
          { key: 'replied', label: 'Respondidas', count: repliedCount, active: 'border-emerald-600 ring-emerald-600', text: 'text-emerald-700' },
          { key: 'closed', label: 'Cerradas', count: closedCount, active: 'border-slate-500 ring-slate-500', text: 'text-slate-700' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilterStatus((prev) => (prev === item.key ? 'todos' : item.key))}
            className={`text-left p-3 sm:p-3.5 rounded-xl border transition cursor-pointer ${
              filterStatus === item.key
                ? `bg-white ${item.active} ring-1 shadow-2xs`
                : 'bg-white/80 border-slate-200 hover:border-slate-300'
            }`}
          >
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <span className={`w-2 h-2 rounded-full ${STATUS_DOT_CLASSES[item.key]}`} />
              {item.label}
            </span>
            <span className={`text-lg sm:text-xl font-extrabold ${item.text} tabular-nums mt-0.5 block`}>
              {item.count}
            </span>
          </button>
        ))}
      </div>

      {/* Bandeja de Consultas */}
      <div className="md:bg-white md:rounded-2xl md:border md:border-slate-200/80 md:shadow-xs overflow-hidden">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center flex flex-col items-center">
            <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
            <span className="text-xs text-slate-500 mt-2">Cargando consultas...</span>
          </div>
        ) : inquiries.length > 0 ? (
          <>
            {/* Vista Mobile: Tarjetas verticales independientes sin scroll horizontal */}
            <div className="md:hidden space-y-3">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className={`bg-white rounded-2xl border shadow-2xs p-4 space-y-2.5 ${
                    inq.status === 'pending' ? 'border-amber-200/90' : 'border-slate-200/90'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-900 leading-snug">
                        {inq.name}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono truncate">
                        {inq.email}
                      </p>
                    </div>

                    {renderStatusBadge(inq.status)}
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-800 leading-snug">
                      {inq.subject}
                    </p>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {inq.message}
                    </p>
                  </div>

                  {inq.productName && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 border border-teal-100 text-[11px] font-semibold">
                        <Tag className="w-3 h-3 shrink-0" />
                        <span className="line-clamp-1">{inq.productName}</span>
                      </span>
                      {inq.variantName && (
                        <span className="text-[10px] text-slate-500 font-mono">
                          · {inq.variantName}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                    <span className="text-[11px] text-slate-500 font-medium truncate">
                      Recibida: {formatDateTime(inq.createdAt)}
                    </span>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => openDetail(inq)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 text-xs font-semibold transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Ver</span>
                      </button>
                      <button
                        onClick={() => setDeleteConfirmInquiry(inq)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="Eliminar consulta"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Vista Desktop: Tabla completa */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Remitente</th>
                    <th className="py-3 px-4">Asunto y Mensaje</th>
                    <th className="py-3 px-4">Recibida</th>
                    <th className="py-3 px-4">Producto / Categoría Asociada</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {inquiries.map((inq) => (
                    <tr
                      key={inq.id}
                      className={`hover:bg-slate-50/50 transition ${
                        inq.status === 'pending' ? 'bg-amber-50/30' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 space-y-0.5">
                        <span className="font-bold text-slate-800 block">{inq.name}</span>
                        <span className="text-[11px] text-slate-400 font-mono block">
                          {inq.email}
                        </span>
                        {inq.phone && (
                          <span className="text-[11px] text-slate-500 block">{inq.phone}</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 max-w-sm space-y-1">
                        <span className="font-bold text-slate-800 block line-clamp-1">
                          {inq.subject}
                        </span>
                        <p className="text-slate-500 line-clamp-1">{inq.message}</p>
                      </td>

                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {formatDateTime(inq.createdAt)}
                      </td>

                      <td className="py-3.5 px-4 text-slate-600">
                        {inq.productName ? (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 border border-teal-100 text-[11px] font-semibold">
                              <Tag className="w-3 h-3 shrink-0" />
                              <span className="line-clamp-1">{inq.productName}</span>
                            </span>
                            {inq.variantName && (
                              <span className="flex items-center gap-1 text-[10px] text-slate-500 font-mono pl-1">
                                <Layers className="w-3 h-3 text-slate-400" />
                                {inq.variantName}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">General / Institucional</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">{renderStatusBadge(inq.status)}</td>

                      <td className="py-3.5 px-4 text-right space-x-1">
                        <button
                          onClick={() => openDetail(inq)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-slate-100 transition cursor-pointer"
                          title="Ver detalle y registrar seguimiento"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmInquiry(inq)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          title="Eliminar consulta"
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
            No se encontraron consultas en este estado.
          </div>
        )}
      </div>

      {/* Modal Detalle de Consulta */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-teal-600 tracking-wider">
                  Detalle de la Consulta
                </span>
                <h3 className="font-bold text-slate-900 text-lg">{selectedInquiry.subject}</h3>
              </div>
              <button
                onClick={() => setSelectedInquiry(null)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Datos del Cliente */}
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl text-xs border border-slate-100">
              <div className="flex items-center gap-2 text-slate-700">
                <User className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="font-semibold">{selectedInquiry.name}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Mail className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="truncate">{selectedInquiry.email}</span>
              </div>
              {selectedInquiry.phone && (
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>{selectedInquiry.phone}</span>
                </div>
              )}
              {selectedInquiry.createdAt && (
                <div className="flex items-center gap-2 text-slate-500">
                  <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>{formatDateTime(selectedInquiry.createdAt)}</span>
                </div>
              )}
            </div>

            {/* Producto asociado si existe */}
            {selectedInquiry.productName && (
              <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-100 text-xs flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase text-teal-700 block">
                    Producto / Categoría consultada
                  </span>
                  <span className="font-bold text-slate-900">{selectedInquiry.productName}</span>
                  {selectedInquiry.variantName && (
                    <span className="block text-[11px] text-teal-800 mt-0.5">
                      Presentación: <strong>{selectedInquiry.variantName}</strong>
                    </span>
                  )}
                </div>
                {selectedInquiry.productSku && (
                  <span className="font-mono text-[10px] font-bold bg-white px-2.5 py-1 rounded border border-teal-200 text-slate-700">
                    SKU: {selectedInquiry.variantSku || selectedInquiry.productSku}
                  </span>
                )}
              </div>
            )}

            {/* Mensaje */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Mensaje del Profesional / Cliente:
              </span>
              <div className="p-4 rounded-2xl bg-slate-100 text-slate-700 text-xs leading-relaxed whitespace-pre-line">
                {selectedInquiry.message}
              </div>
            </div>

            {/* Registrar seguimiento */}
            <form onSubmit={handleSubmitStatus} className="space-y-3 pt-1 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Registrar seguimiento
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Estado
                </label>
                <select
                  value={statusForm.status}
                  onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white cursor-pointer focus:outline-hidden focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  Podés mantener el mismo estado y registrar solo una nota.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Comentario *
                </label>
                <textarea
                  value={statusForm.comment}
                  onChange={(e) => setStatusForm({ ...statusForm, comment: e.target.value })}
                  rows={3}
                  maxLength={1000}
                  placeholder="Describí qué hiciste o qué falta para dar seguimiento..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 text-sm resize-none focus:outline-hidden"
                />
                <div className="flex items-center justify-between mt-1">
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_COMMENTS.map((quick) => (
                      <button
                        key={quick}
                        type="button"
                        onClick={() => setStatusForm({ ...statusForm, comment: quick })}
                        className="text-[10px] font-semibold px-2 py-1 rounded-full bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-600 transition cursor-pointer"
                      >
                        {quick}
                      </button>
                    ))}
                  </div>
                  <span className="text-[10px] text-slate-400 tabular-nums shrink-0">
                    {statusForm.comment.length}/1000
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedInquiry(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={submittingStatus || !statusForm.comment.trim()}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal-600 text-white font-bold text-xs shadow-md hover:bg-teal-700 transition disabled:opacity-50 cursor-pointer"
                >
                  {submittingStatus && <Loader2 className="w-4 h-4 animate-spin" />}
                  <Send className="w-3.5 h-3.5" />
                  {submittingStatus ? 'Guardando...' : 'Registrar'}
                </button>
              </div>
            </form>

            {/* Historial de seguimiento */}
            <div className="space-y-3 pt-1 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Historial de seguimiento
                </span>
              </div>

              {history.length > 0 ? (
                <ol className="relative space-y-4 border-l border-slate-200 pl-4 ml-1">
                  {history.map((entry, index) => (
                    <li key={index} className="relative">
                      <span
                        className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full ${
                          entry.type === 'created' ? 'bg-slate-400' : STATUS_DOT_CLASSES[entry.toStatus] || 'bg-slate-400'
                        }`}
                      />
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-800">
                            {entry.type === 'created'
                              ? 'Consulta recibida'
                              : `${STATUS_LABELS[entry.fromStatus] || entry.fromStatus || '—'} → ${STATUS_LABELS[entry.toStatus] || entry.toStatus}`}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono shrink-0">
                            {formatDateTime(entry.createdAt)}
                          </span>
                        </div>
                        {entry.type !== 'created' && (
                          <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                            {entry.comment}
                          </p>
                        )}
                        {entry.type !== 'created' && (entry.authorName || entry.authorEmail) && (
                          <p className="text-[10px] text-slate-400">
                            Registrado por{' '}
                            {entry.authorName && entry.authorEmail
                              ? `${entry.authorName} (${entry.authorEmail})`
                              : entry.authorName || entry.authorEmail}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-xs text-slate-400">Sin seguimientos registrados todavía.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmación de Eliminación */}
      {deleteConfirmInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">¿Eliminar consulta?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Se eliminará el mensaje de {deleteConfirmInquiry.name} y todo su historial.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmInquiry(null)}
                className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                className="px-5 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 shadow-md transition cursor-pointer"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
