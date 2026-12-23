// Polyfills for ES2024 / Node 22+ APIs used by Expo SDK 58 CLI & Metro on Node 20.
// Permanent fix: upgrade Node.js to LTS (>= 22.13.0) via `winget upgrade OpenJS.NodeJS.LTS`.

if (typeof URL.parse !== 'function') {
  URL.parse = function parse(input, base) {
    try {
      return base !== undefined ? new URL(input, base) : new URL(input);
    } catch {
      return null;
    }
  };
}

if (typeof Promise.withResolvers !== 'function') {
  Promise.withResolvers = function withResolvers() {
    let resolve, reject;
    const promise = new Promise((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  };
}

if (typeof Object.groupBy !== 'function') {
  Object.groupBy = function groupBy(items, callbackfn) {
    const obj = Object.create(null);
    let i = 0;
    for (const value of items) {
      const key = callbackfn(value, i++);
      if (!(key in obj)) obj[key] = [];
      obj[key].push(value);
    }
    return obj;
  };
}

if (typeof Map.groupBy !== 'function') {
  Map.groupBy = function groupBy(items, callbackfn) {
    const map = new Map();
    let i = 0;
    for (const value of items) {
      const key = callbackfn(value, i++);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(value);
    }
    return map;
  };
}
