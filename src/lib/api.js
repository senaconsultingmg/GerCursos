// Persistência no MockAPI.
// Todo o estado do app fica em UM registro do recurso (campo "data", em JSON).
// É o jeito mais simples de testar; no sistema definitivo cada entidade vira uma tabela.

export const API_URL = import.meta.env.VITE_API_URL || 'https://6b1ae16e9db001fe3a8a004f.mockapi.io/gerCursos'
const APP = 'gercursos-v1'

async function req(url, opts) {
  const r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opts })
  if (!r.ok) throw new Error(`MockAPI respondeu ${r.status}`)
  return r.json()
}
const parse = rec => ({ id: rec.id, updatedAt: +rec.updatedAt || 0, data: JSON.parse(rec.data) })

// Lê o registro mais recente do app (ou null se ainda não existe)
export async function loadState() {
  const list = await req(API_URL)
  const recs = (Array.isArray(list) ? list : []).filter(x => x.app === APP && x.data)
  if (!recs.length) return null
  // Sempre o registro mais antigo: se duas pessoas abrirem o app vazio ao mesmo tempo,
  // todos passam a usar o mesmo registro (o duplicado é ignorado)
  recs.sort((a, b) => +a.id - +b.id)
  return parse(recs[0])
}
export async function fetchState(id) { return parse(await req(`${API_URL}/${id}`)) }

export async function createState(data) {
  const updatedAt = Date.now()
  const rec = await req(API_URL, { method: 'POST', body: JSON.stringify({ app: APP, updatedAt, data: JSON.stringify(data) }) })
  return { id: rec.id, updatedAt }
}
export async function saveState(id, data) {
  const updatedAt = Date.now()
  await req(`${API_URL}/${id}`, { method: 'PUT', body: JSON.stringify({ app: APP, updatedAt, data: JSON.stringify(data) }) })
  return updatedAt
}
