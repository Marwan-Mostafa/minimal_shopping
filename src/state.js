// كل القراءة والكتابة جوه try: التخزين ممكن يكون مقفول من المتصفح.
// undefined = التخزين مش متاح، null = مفيش قيمة متخزنة.
function read(storage, key) {
  let raw;
  try {
    raw = window[storage].getItem(key);
  } catch {
    return undefined;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function write(storage, key, value) {
  try {
    if (value === null) window[storage].removeItem(key);
    else window[storage].setItem(key, JSON.stringify(value));
  } catch {
    // هنكمل من الذاكرة لحد ما الصفحة تتقفل
  }
}

const isCartItem = (item) =>
  typeof item?.key === "string" && Number.isFinite(item.price) && Number.isInteger(item.qty) && item.qty > 0;

const cleanCart = (value) => (Array.isArray(value) ? value.filter(isCartItem) : []);
const cleanFavorites = (value) => (Array.isArray(value) ? [...new Set(value.filter(Number.isInteger))] : []);
const cleanUser = (value) => (typeof value?.email === "string" ? value : null);

function createStore(load, save) {
  const listeners = new Set();
  let value = load(undefined);

  const refresh = () => {
    value = load(value);
  };
  const notify = () => listeners.forEach((fn) => fn());

  return {
    get: () => value,
    // بنقرا آخر نسخة قبل التعديل، عشان تبويب تاني ممكن يكون غيّرها
    update(change) {
      refresh();
      value = change(value);
      save(value);
      notify();
    },
    sync() {
      refresh();
      notify();
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

const localStore = (key, clean) =>
  createStore(
    (current) => {
      const stored = read("localStorage", key);
      return stored === undefined ? current ?? clean(null) : clean(stored);
    },
    (value) => write("localStorage", key, value)
  );

const favoriteStore = localStore("favorites", cleanFavorites);
const cartStore = localStore("cart", cleanCart);
const userStore = createStore(
  (current) => {
    const local = read("localStorage", "user");
    const session = read("sessionStorage", "user");
    if (local === undefined && session === undefined) return current ?? null;
    return cleanUser(local) ?? cleanUser(session);
  },
  () => {}
);

const stores = [favoriteStore, cartStore, userStore];
const syncAll = () => stores.forEach((store) => store.sync());

// تبويب تاني عدّل البيانات، أو الصفحة رجعت من زرار Back بنسخة قديمة
window.addEventListener("storage", syncAll);
window.addEventListener("pageshow", (e) => e.persisted && syncAll());

export const favorites = {
  ids: () => favoriteStore.get(),
  has: (id) => favoriteStore.get().includes(id),
  toggle(id) {
    favoriteStore.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  },
  // بتشيل المنتجات اللي مبقتش موجودة، عشان العدد يطابق اللي ظاهر
  prune(isKnown) {
    if (!favoriteStore.get().every(isKnown)) favoriteStore.update((ids) => ids.filter(isKnown));
  },
  subscribe: favoriteStore.subscribe,
};

const atLimit = (item) => Number.isInteger(item.stock) && item.qty >= item.stock;

export const cart = {
  items: () => cartStore.get(),
  count: () => cartStore.get().reduce((sum, i) => sum + i.qty, 0),
  total: () => cartStore.get().reduce((sum, i) => sum + i.price * i.qty, 0),
  atLimit,

  // بترجع false لو الكمية وصلت لآخر المخزون
  add(product, size = null) {
    const key = size ? `${product.id}-${size}` : `${product.id}`;
    let added = true;

    cartStore.update((items) => {
      const existing = items.find((i) => i.key === key);
      if (!existing) {
        const { id, title, price, thumbnail, stock } = product;
        return [...items, { key, id, title, price, thumbnail, stock, size, qty: 1 }];
      }
      const current = { ...existing, stock: product.stock };
      added = !atLimit(current);
      return items.map((i) => (i === existing ? { ...current, qty: current.qty + (added ? 1 : 0) } : i));
    });
    return added;
  },

  changeQty(key, change) {
    cartStore.update((items) =>
      items
        .map((i) => (i.key === key && !(change > 0 && atLimit(i)) ? { ...i, qty: i.qty + change } : i))
        .filter((i) => i.qty > 0)
    );
  },

  remove(key) {
    cartStore.update((items) => items.filter((i) => i.key !== key));
  },

  // بتفضّي السلة وترجّع اللي كان فيها
  takeAll() {
    let taken = [];
    cartStore.update((items) => {
      taken = items;
      return [];
    });
    return taken;
  },

  subscribe: cartStore.subscribe,
};

export const auth = {
  user: () => userStore.get(),
  login(user, remember) {
    write("localStorage", "user", remember ? user : null);
    write("sessionStorage", "user", remember ? null : user);
    userStore.sync();
  },
  logout() {
    write("localStorage", "user", null);
    write("sessionStorage", "user", null);
    userStore.sync();
  },
  subscribe: userStore.subscribe,
};
