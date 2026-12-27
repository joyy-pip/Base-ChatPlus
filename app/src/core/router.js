let stack = [];
let listener = () => {};

export function onChange(fn) { listener = fn; }
export function current() { return stack.at(-1); }

export function navigate(name, { replace = false, reset = false } = {}) {
  if (reset) stack = [];
  else if (replace) stack.pop();
  stack.push(name);
  listener(name);
}

export function back() {
  if (stack.length <= 1) return false;
  stack.pop();
  listener(current());
  return true;
}
