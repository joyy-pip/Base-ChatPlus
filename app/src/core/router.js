let stack = [];
let listener = () => {};

export function onChange(fn) { listener = fn; }
export function current() { return stack.at(-1); }

export function navigate(name, { replace = false, reset = false } = {}) {
  const direction = reset || replace || !stack.length ? 'fade' : 'forward';
  if (reset) stack = [];
  else if (replace) stack.pop();
  stack.push(name);
  listener(name, direction);
}

export function back() {
  if (stack.length <= 1) return false;
  stack.pop();
  listener(current(), 'back');
  return true;
}
