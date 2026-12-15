const read = (storage, key, fallback) => {
  try {
    return JSON.parse(storage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const write = (storage, key, value) => {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
  }
};

let favoriteIds = read(localStorage, "favorites", []);

export const favorites = {
  has: (id) => favoriteIds.includes(id),

  toggle(id) {
    favoriteIds = favoriteIds.includes(id)
      ? favoriteIds.filter((x) => x !== id)
      : [...favoriteIds, id];
    write(localStorage, "favorites", favoriteIds);
    return favoriteIds.includes(id);
  },
};

let items = read(localStorage, "cart", []);
const listeners = new Set();

function commit(next) {
  items = next;
  write(localStorage, "cart", items);
  listeners.forEach((fn) => fn(items));
}

export const cart = {
  items: () => items,
  count: () => items.reduce((sum, i) => sum + i.qty, 0),
  total: () => items.reduce((sum, i) => sum + i.price * i.qty, 0),

  add(product, size) {
    const key = `${product.id}-${size}`;
    const exists = items.some((i) => i.key === key);
    commit(
      exists
        ? items.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
        : [
          ...items,
          { key, id: product.id, title: product.title, price: product.price, thumbnail: product.thumbnail, size, qty: 1 },
        ]
    );
  },

  setQty(key, qty) {
    commit(qty <= 0 ? items.filter((i) => i.key !== key) : items.map((i) => (i.key === key ? { ...i, qty } : i)));
  },

  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

export const auth = {
  user: () => read(localStorage, "user", null) ?? read(sessionStorage, "user", null),
  login(user, remember) {
    write(remember ? localStorage : sessionStorage, "user", user);
  },

  logout() {
    localStorage.removeItem("user");
    sessionStorage.removeItem("user");
  },
};