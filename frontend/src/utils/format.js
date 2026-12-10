// Formatos compartidos de toda la interfaz (moneda y fechas en es-AR).

const currencyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'USD',
  currencyDisplay: 'narrowSymbol',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const dateTimeFormatter = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

// Precios en dólares estadounidenses: símbolo $, miles con punto, decimales
// con coma y siempre dos decimales. Valores vacíos o inválidos muestran $ 0,00.
export function formatCurrency(value) {
  const number = Number(value);
  return currencyFormatter.format(Number.isFinite(number) ? number : 0);
}

// Valor para <input type="date"> (YYYY-MM-DD) a partir de una fecha ISO.
export function toDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
}

// Fecha corta (dd/mm/aaaa). El fallback distingue "sin dato" de un valor inválido.
export function formatDate(value, fallback = '-') {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : dateFormatter.format(date);
}

// Fecha y hora cortas (dd/mm/aaaa hh:mm).
export function formatDateTime(value, fallback = '-') {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : dateTimeFormatter.format(date);
}
