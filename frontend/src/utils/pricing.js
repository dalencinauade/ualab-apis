import { formatCurrency } from './format';

// Cálculo del precio final y la etiqueta de descuento, compartido por las
// tarjetas de producto y la ficha. Normaliza a número para aceptar datos
// provenientes de la API como string o number.
export function applyDiscount(price, discount) {
  const basePrice = Number(price) || 0;
  const value = Number(discount?.value) || 0;

  if (!discount || value <= 0) {
    return { finalPrice: basePrice, discountLabel: null };
  }

  if (discount.type === 'percent') {
    return {
      finalPrice: Math.max(0, basePrice * (1 - value / 100)),
      discountLabel: `-${discount.value}%`,
    };
  }

  if (discount.type === 'amount') {
    return {
      finalPrice: Math.max(0, basePrice - value),
      discountLabel: `-${formatCurrency(value)}`,
    };
  }

  return { finalPrice: basePrice, discountLabel: null };
}
