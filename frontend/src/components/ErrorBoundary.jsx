import React from 'react';

// Barrera de errores global: captura errores de render y muestra un fallback
// amigable en lugar de dejar la pantalla en blanco.
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Error capturado por ErrorBoundary:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 max-w-md w-full text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <span className="text-2xl font-bold">!</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Ocurrió un error inesperado</h1>
              <p className="text-sm text-slate-500 mt-1">
                Se produjo un problema al mostrar esta pantalla. Podés intentar recargar la página.
              </p>
            </div>
            <button
              onClick={this.handleReload}
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-sm transition cursor-pointer"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
