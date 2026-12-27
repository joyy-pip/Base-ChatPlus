export function input(label, type = 'text') {
  const el = document.createElement('label');
  el.className = 'field';
  const field = document.createElement('input');
  field.type = type;
  el.append(label, field);
  return { el, field };
}
