// Orden alfabético consistente para nombres en español.
// sensitivity: 'base' ignora mayúsculas y acentos; numeric ordena "2" antes que "10".
const collator = new Intl.Collator('es', { sensitivity: 'base', numeric: true });

export function compareByName(a, b) {
    return collator.compare(String(a?.name ?? ''), String(b?.name ?? ''));
}
