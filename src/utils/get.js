export function get(obj, path, def = undefined) {
  return path.split('.').reduce((o,k)=> (o && o[k] !== undefined ? o[k] : undefined), obj) ?? def;
}