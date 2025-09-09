export function getByPath<T = unknown>(
  obj: unknown,
  path: string
): T | undefined {
  if (!obj || !path) return undefined;
  const parts = path.split(".");
  let current: any = obj;
  for (const part of parts) {
    if (current == null) return undefined;
    current = current[part];
  }
  return current as T | undefined;
}

export function setByPath(obj: any, path: string, value: unknown) {
  const parts = path.split(".");
  let current = obj;
  parts.forEach((part, index) => {
    if (index === parts.length - 1) {
      current[part] = value;
    } else {
      if (current[part] == null || typeof current[part] !== "object") {
        current[part] = {};
      }
      current = current[part];
    }
  });
}
