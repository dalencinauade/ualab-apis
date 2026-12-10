// Normaliza la ruta de una imagen: respeta URLs absolutas y rutas que ya
// empiezan con "/", y antepone /uploads/ a los nombres de archivo locales.
export function resolveImageUrl(value) {
  if (!value) return null;
  return value.startsWith('http') || value.startsWith('/') ? value : `/uploads/${value}`;
}
