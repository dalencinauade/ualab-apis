import React, { useEffect, useRef, useImperativeHandle, forwardRef, useState } from 'react';

export const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

const SCRIPT_ID = 'recaptcha-api';
const READY_TIMEOUT_MS = 10000;
const POLL_INTERVAL_MS = 100;

let readyPromise = null;

// window.grecaptcha existe como stub antes de que render() esté disponible.
// Por eso no alcanza con chequear que el objeto exista: hay que esperar la función.
function isRecaptchaReady() {
  return Boolean(window.grecaptcha && typeof window.grecaptcha.render === 'function');
}

// Inyecta el script una sola vez, en modo explícito para controlar el render nosotros.
function loadRecaptchaScript() {
  if (window.grecaptcha || document.getElementById(SCRIPT_ID)) return;

  const script = document.createElement('script');
  script.id = SCRIPT_ID;
  script.src = 'https://www.google.com/recaptcha/api.js?render=explicit&hl=es';
  script.async = true;
  script.defer = true;
  document.head.appendChild(script);
}

// Espera a que la librería esté realmente operativa. Comparte la misma promesa
// entre montajes para no lanzar varios renders en paralelo.
function waitUntilReady() {
  if (isRecaptchaReady()) return Promise.resolve();

  if (!readyPromise) {
    readyPromise = new Promise((resolve, reject) => {
      const startedAt = Date.now();

      const check = () => {
        if (isRecaptchaReady()) {
          resolve();
          return;
        }

        if (Date.now() - startedAt > READY_TIMEOUT_MS) {
          reject(new Error('reCAPTCHA no terminó de cargar'));
          return;
        }

        setTimeout(check, POLL_INTERVAL_MS);
      };

      check();
    }).catch((error) => {
      // Se libera para permitir que un remontaje o reintento vuelva a esperar.
      readyPromise = null;
      throw error;
    });
  }

  return readyPromise;
}

// Checkbox de reCAPTCHA v2. Expone getToken() y reset() mediante una ref.
const Recaptcha = forwardRef(function Recaptcha(_props, ref) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useImperativeHandle(ref, () => ({
    getToken: () => {
      if (!isRecaptchaReady() || typeof window.grecaptcha.getResponse !== 'function') return '';
      if (widgetIdRef.current != null) return window.grecaptcha.getResponse(widgetIdRef.current);
      return window.grecaptcha.getResponse();
    },
    reset: () => {
      if (isRecaptchaReady() && widgetIdRef.current != null) {
        window.grecaptcha.reset(widgetIdRef.current);
      }
    },
  }));

  useEffect(() => {
    if (!RECAPTCHA_SITE_KEY) return;
    let cancelled = false;

    setFailed(false);
    // Un reintento recrea el contenedor (ver key), así que se descarta el widget previo.
    widgetIdRef.current = null;

    const mountWidget = async () => {
      loadRecaptchaScript();

      try {
        await waitUntilReady();
      } catch {
        if (!cancelled) setFailed(true);
        return;
      }

      if (cancelled || !containerRef.current || widgetIdRef.current != null) return;
      // Si el contenedor ya tiene un widget (remontaje), no se renderiza de nuevo.
      if (containerRef.current.hasChildNodes()) return;

      try {
        widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
          sitekey: RECAPTCHA_SITE_KEY,
          'expired-callback': () => {
            // El token vence a los ~2 minutos: se resetea para que se vuelva a marcar.
            if (widgetIdRef.current != null) {
              window.grecaptcha.reset(widgetIdRef.current);
            }
          },
          'error-callback': () => {
            if (!cancelled) setFailed(true);
          },
        });
      } catch {
        if (!cancelled) setFailed(true);
      }
    };

    mountWidget();

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  if (!RECAPTCHA_SITE_KEY) return null;

  return (
    <div className="flex flex-col items-center gap-1">
      <div key={attempt} ref={containerRef} />
      {failed && (
        <button
          type="button"
          onClick={() => setAttempt(value => value + 1)}
          className="text-xs text-rose-500 font-medium underline cursor-pointer"
        >
          No pudimos cargar la verificación. Reintentar
        </button>
      )}
    </div>
  );
});

export default Recaptcha;
