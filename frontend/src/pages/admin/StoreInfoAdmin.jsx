import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import { useStoreInfo } from '../../context/StoreInfoContext';
import { useToast } from '../../context/ToastContext';
import usePageTitle from '../../hooks/usePageTitle';
import { resolveImageUrl } from '../../utils/images';
import {
  FlaskConical,
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Save,
  Loader2,
  Upload,
} from 'lucide-react';
import { InstagramIcon, FacebookIcon, TwitterIcon, LinkedInIcon } from '../../components/common/SocialIcons';

export default function StoreInfoAdmin() {
  const { storeInfo, fetchStoreInfo } = useStoreInfo();
  const { addToast } = useToast();
  usePageTitle('Datos institucionales');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    phone: '',
    email: '',
    whatsapp: '',
    hours: '',
    social: {
      instagram: '',
      facebook: '',
      twitter: '',
      linkedin: '',
    },
  });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [faviconFile, setFaviconFile] = useState(null);
  const [faviconPreview, setFaviconPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (storeInfo) {
      setFormData({
        name: storeInfo.name || '',
        description: storeInfo.description || '',
        address: storeInfo.address || '',
        phone: storeInfo.phone || '',
        email: storeInfo.email || '',
        whatsapp: storeInfo.whatsapp || '',
        hours: storeInfo.hours || '',
        social: {
          instagram: storeInfo.social?.instagram || '',
          facebook: storeInfo.social?.facebook || '',
          twitter: storeInfo.social?.twitter || '',
          linkedin: storeInfo.social?.linkedin || '',
        },
      });
      if (storeInfo.logo) {
        setLogoPreview(resolveImageUrl(storeInfo.logo));
      }
      if (storeInfo.favicon) {
        setFaviconPreview(resolveImageUrl(storeInfo.favicon));
      }
    }
  }, [storeInfo]);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleFaviconChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFaviconFile(file);
      setFaviconPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      addToast('El nombre del laboratorio / comercio es obligatorio', 'error');
      return;
    }

    setSubmitting(true);
    try {
      // 1. Guardar info institucional compatible con StoreInfoController
      await api.put('/api/store-info', {
        name: formData.name.trim(),
        description: formData.description.trim(),
        address: formData.address.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        whatsapp: formData.whatsapp.trim(),
        hours: formData.hours.trim(),
        social: formData.social,
      });

      // 2. Si seleccionó un archivo de logo, subirlo
      if (logoFile) {
        const uploadData = new FormData();
        uploadData.append('logo', logoFile);
        await api.post('/api/store-info/logo', uploadData);
      }

      // 3. Si seleccionó un archivo de favicon, subirlo
      if (faviconFile) {
        const uploadData = new FormData();
        uploadData.append('favicon', faviconFile);
        await api.post('/api/store-info/favicon', uploadData);
      }

      addToast(`Información institucional de ${formData.name || 'la tienda'} guardada con éxito`, 'success');
      await fetchStoreInfo();
    } catch (err) {
      addToast(err.message || 'Error al guardar la información', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 pb-12 max-w-4xl">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-700 block">
          Datos institucionales
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
          Configuración del sitio
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 sm:p-6 space-y-5"
      >
        {/* Logo y Favicon del Comercio */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-teal-50 border-2 border-dashed border-teal-300 flex items-center justify-center overflow-hidden shrink-0">
              {logoPreview ? (
                <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <FlaskConical className="w-7 h-7 sm:w-8 sm:h-8 text-teal-600" />
              )}
            </div>
            <div className="space-y-1.5 min-w-0">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Logo Institucional
              </span>
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-slate-500" />
                <span>Seleccionar Imagen</span>
                <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
              </label>
              <p className="text-[11px] text-slate-400">PNG o JPG recomendado</p>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:ml-6">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-slate-50 border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden shrink-0">
              {faviconPreview ? (
                <img src={faviconPreview} alt="Favicon" className="w-full h-full object-contain" />
              ) : (
                <FlaskConical className="w-5 h-5 text-slate-400" />
              )}
            </div>
            <div className="space-y-1.5 min-w-0">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Favicon
              </span>
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-slate-500" />
                <span>Seleccionar Imagen</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFaviconChange}
                  className="hidden"
                />
              </label>
              <p className="text-[11px] text-slate-400">Ícono de la pestaña (PNG recomendado)</p>
            </div>
          </div>
        </div>

        {/* Campos Principales */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Nombre de la tienda *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ej: Mi Laboratorio S.A."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 text-sm focus:outline-hidden font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Descripción institucional
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Breve reseña sobre la droguería / proveeduría científica..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 text-sm focus:outline-hidden resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Dirección
              </label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Lima 757, Monserrat, CABA"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 text-sm focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Horarios de atención
              </label>
              <div className="relative">
                <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={formData.hours}
                  onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                  placeholder="Lunes a Viernes de 08:30 a 18:00 hs"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 text-sm focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Teléfono de Contacto
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+54 11 4000-7600"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 text-sm focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                WhatsApp
              </label>
              <div className="relative">
                <MessageCircle className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  placeholder="+5491140007600"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 text-sm focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="ventas@tudominio.com.ar"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 text-sm focus:outline-hidden"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Redes Sociales */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Redes Sociales
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Instagram (URL o usuario)
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <InstagramIcon className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={formData.social.instagram}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      social: { ...formData.social, instagram: e.target.value },
                    })
                  }
                  placeholder="https://instagram.com/tumarca"
                  className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:border-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Facebook (URL o página)
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <FacebookIcon className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={formData.social.facebook}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      social: { ...formData.social, facebook: e.target.value },
                    })
                  }
                  placeholder="https://facebook.com/tumarca"
                  className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:border-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                X / Twitter (URL o usuario)
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <TwitterIcon className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={formData.social.twitter}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      social: { ...formData.social, twitter: e.target.value },
                    })
                  }
                  placeholder="https://x.com/tumarca"
                  className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:border-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                LinkedIn (URL o página)
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <LinkedInIcon className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={formData.social.linkedin}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      social: { ...formData.social, linkedin: e.target.value },
                    })
                  }
                  placeholder="https://linkedin.com/company/tumarca"
                  className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:border-teal-600"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Guardando...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Guardar Cambios</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
