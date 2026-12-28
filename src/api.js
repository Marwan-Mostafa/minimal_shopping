const BASE = "https://dummyjson.com";

async function request(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw Object.assign(new Error(`Request failed: ${res.status}`), { status: res.status });
  return res.json();
}

export function getProducts({ limit = 8, skip = 0 } = {}) {
  return request(`/products?limit=${limit}&skip=${skip}&select=id,title,price,description,thumbnail`);
}

export function getProduct(id) {
  return request(`/products/${encodeURIComponent(id)}`);
}

// تسجيل دخول تجريبي: DummyJSON بيستخدم username مش email، والديزاين فيه Email.
// لما يبقى عندنا backend حقيقي، بنبدّل الدالة دي بس.
export async function login({ email }) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return { email, name: email.split("@")[0] };
}