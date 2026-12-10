// Validación de email compartida por los formularios.
// Se conserva la misma expresión que usaban los formularios para no cambiar el comportamiento.
const EMAIL_PATTERN = /\S+@\S+\.\S+/;

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value ?? '').trim());
}
