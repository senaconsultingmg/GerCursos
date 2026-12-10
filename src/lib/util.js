// Funções e constantes usadas em todo o app

const z = n => String(n).padStart(2, '0')
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}` }
export const now = () => { const d = new Date(); return `${today()} ${z(d.getHours())}:${z(d.getMinutes())}` }
export const uid = () => Math.random().toString(36).slice(2, 8)
export const fd = d => (d ? d.split('-').reverse().join('/') : '—')
export const fts = ts => (ts ? fd(ts.split(' ')[0]) + (ts.split(' ')[1] ? ' ' + ts.split(' ')[1] : '') : '')
export const brl = n => 'R$ ' + Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const ETAPAS = ['Inscrição', 'Pré-seleção', 'Seleção final', 'Convocação', 'Execução', 'Encerramento']
export const NA_ETAPA = { 0: 'na inscrição', 1: 'na pré-seleção', 2: 'na seleção final' }
export const ST = { abertas: ['Inscrições abertas', 'or'], breve: ['Em breve', ''], fech: ['Inscrições encerradas', 'warn'], enc: ['Turma encerrada', ''] }
export const APP_ST = { ativo: ['Em andamento', ''], espera: ['Lista de espera', 'warn'], nao_sel: ['Não selecionado', 'bad'], desistente: ['Desistente', 'bad'], aprovado: ['Concluído – aprovado', 'ok'], reprovado: ['Concluído – não aprovado', 'bad'] }
export const REGIMES = ['CLT', 'Jovem Aprendiz', 'Estágio', 'Temporário', 'PJ', 'Autônomo']
export const AREAS = ['Administrativo', 'Alimentação', 'Beleza', 'Comércio', 'Tecnologia', 'Indústria', 'Serviços gerais']
export const ESCOLAS = ['Ensino fundamental incompleto', 'Ensino fundamental completo', 'Ensino médio incompleto', 'Ensino médio completo', 'Superior incompleto']

export const courseStatus = c => (c.encerrada ? 'enc' : today() < c.ini ? 'breve' : today() > c.fim ? 'fech' : 'abertas')
export const reqStr = d => (d.obrig ? 'Obrigatório ' + NA_ETAPA[d.etapa] : 'Opcional')

export const idade = n => {
  if (!n) return null
  const [y, m, d] = n.split('-').map(Number), [ty, tm, td] = today().split('-').map(Number)
  return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0)
}
export const idadeTxt = n => { const i = idade(n); return i == null || i < 0 ? 'Data inválida' : `${i} anos` + (i < 18 ? ' · menor de idade: um responsável precisará aceitar o termo do curso' : '') }

// Distância: linha reta × 1,3 como estimativa do caminho pelas ruas
export function km(a, b) {
  const t = x => (x * Math.PI) / 180, dLa = t(b.lat - a.lat), dLo = t(b.lng - a.lng)
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLo / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h)) * 1.3
}
export const perCap = p => ((+p.renda || 0) + p.familia.reduce((s, m) => s + (+m.renda || 0), 0)) / (p.familia.length + 1)

export const CIDADES = { 'Belo Horizonte': [-19.92, -43.94], Betim: [-19.967, -44.198], Contagem: [-19.932, -44.054], 'Ribeirão das Neves': [-19.767, -44.087], Ibirité: [-20.022, -44.058], Esmeraldas: [-19.762, -44.314], Sarzedo: [-20.036, -44.144], Igarapé: [-20.07, -44.3], 'Santa Luzia': [-19.77, -43.85], Vespasiano: [-19.69, -43.92] }
const CEPS = [[32450, 32459, 'Sarzedo'], [30000, 31999, 'Belo Horizonte'], [32000, 32399, 'Contagem'], [32400, 32499, 'Ibirité'], [32500, 32699, 'Betim'], [32800, 32899, 'Esmeraldas'], [32900, 32999, 'Igarapé'], [33000, 33199, 'Santa Luzia'], [33200, 33299, 'Vespasiano'], [33800, 33999, 'Ribeirão das Neves']]
export const cepCidade = cep => { const s = String(cep || '').replace(/\D/g, ''); if (s.length < 5) return null; const n = +s.slice(0, 5), r = CEPS.find(([a, b]) => n >= a && n <= b); return r ? r[2] : null }
// Posição aproximada pela cidade + bairro (no sistema definitivo: ViaCEP + Nominatim/OpenStreetMap)
export const geo = (cid, bairro) => { const c = CIDADES[cid] || CIDADES['Belo Horizonte']; let h = 7; for (const ch of bairro || '') h = (h * 31 + ch.charCodeAt(0)) % 9973; return { lat: c[0] + ((h % 100) - 50) / 2500, lng: c[1] + ((Math.floor(h / 100) % 100) - 50) / 2500 } }
export const endStr = p => `${p.rua}, ${p.num}${p.comp ? ' (' + p.comp + ')' : ''} – ${p.bairro}, ${p.cidade}/${p.uf}`

export const pwOk = s => s.length >= 8 && /[A-Za-z]/.test(s) && /\d/.test(s)
export const genPw = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'; let s; do { s = ''; for (const x of crypto.getRandomValues(new Uint32Array(10))) s += a[x % a.length] } while (!pwOk(s)); return s }

export const vStatus = v => (v.status === 'encerrada' || (v.limite && v.limite < today()) ? 'encerrada' : 'aberta')
export const salStr = v => (v.sal ? brl(v.sal) : '') + (v.salTxt ? (v.sal ? ' ' : '') + v.salTxt : '') || 'A combinar'
export const idStr = v => (v.idMin && v.idMax ? `${v.idMin} a ${v.idMax} anos` : v.idMin ? `A partir de ${v.idMin} anos` : v.idMax ? `Até ${v.idMax} anos` : 'Sem restrição')

export const addMail = (d, to, ass) => d.mail.unshift({ ts: now(), to, ass })

// Texto formatado: só tags simples, links http(s) e imagens embutidas
const OK_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'P', 'BR', 'UL', 'OL', 'LI', 'H3', 'H4', 'A', 'IMG', 'DIV', 'SPAN', 'BLOCKQUOTE'])
export function clean(html) {
  const doc = new DOMParser().parseFromString('<body>' + (html || '') + '</body>', 'text/html')
  ;(function walk(n) {
    for (const el of [...n.children]) {
      if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META'].includes(el.tagName)) { el.remove(); continue }
      walk(el)
      if (!OK_TAGS.has(el.tagName)) { el.replaceWith(...el.childNodes); continue }
      for (const a of [...el.attributes]) {
        const keep = (el.tagName === 'A' && a.name === 'href' && /^(https?:|mailto:)/i.test(a.value)) || (el.tagName === 'IMG' && a.name === 'src' && /^data:image\/(png|jpe?g|gif|webp);/i.test(a.value)) || (el.tagName === 'IMG' && a.name === 'alt')
        if (!keep) el.removeAttribute(a.name)
      }
      if (el.tagName === 'A') { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener') }
      if (el.tagName === 'IMG' && !el.getAttribute('src')) el.remove()
    }
  })(doc.body)
  return doc.body.innerHTML
}
export const plain = (html, n) => { const t = new DOMParser().parseFromString((html || '').replace(/<\/(p|h3|h4|li|div)>|<br\s*\/?>/gi, ' $&'), 'text/html').body.textContent.replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n).trim() + '…' : t }

// Consultas que dependem do estado
export function model(S) {
  const P = id => S.people.find(x => x.id === id)
  const C = id => S.courses.find(x => x.id === id)
  const dn = k => S.cat[k] || k
  const myActive = pid => S.apps.filter(a => a.p === pid && !['nao_sel', 'desistente', 'aprovado', 'reprovado'].includes(a.st))
  const myMsgs = pid => S.msgs.filter(m => m.dest.includes(pid))
  const resumo = (cid, pid) => {
    const A = S.aulas[cid]; if (!A) return { freq: 0, media: null }
    const n = A.datas.length, pr = A.datas.filter(d => A.pres[d]?.[pid]).length
    const ev = A.evals.filter(e => e.notas[pid] != null), ps = ev.reduce((s, e) => s + +e.peso, 0)
    return { freq: n ? Math.round((pr / n) * 100) : 0, media: ps ? (ev.reduce((s, e) => s + e.notas[pid] * e.peso, 0) / ps).toFixed(1) : null }
  }
  return {
    P, C, dn, myActive, myMsgs, resumo,
    missing: (p, c, upto) => c.docs.filter(d => d.obrig && d.etapa <= upto && !p.docs[d.k]).map(d => dn(d.k)),
    famMissing: (p, c) => (c.renda ? p.familia.reduce((s, m) => s + c.docsFam.filter(d => d.obrig && !m.docs[d.k]).length, 0) : 0),
    needsFam: pid => myActive(pid).some(a => C(a.c)?.renda),
    unread: pid => myMsgs(pid).filter(m => !m.lidas[pid]).length,
    vagasOcup: c => S.apps.filter(a => a.c === c.id && a.etapa >= 3 && a.st === 'ativo').length,
    alunos: cid => S.apps.filter(a => a.c === cid && a.etapa >= 4 && ['ativo', 'aprovado', 'reprovado'].includes(a.st)).map(a => P(a.p)),
    finalDe: a => { if (a.final) return a.final; const A = S.aulas[a.c], r = resumo(a.c, a.p); return { media: r.media, freq: r.freq, evals: (A?.evals || []).map(e => [e.nome, e.notas[a.p] ?? '—']) } },
    emailUsado: (em, except) => { em = em.trim().toLowerCase(); return em === S.admin.email || S.instr.some(i => i.email.toLowerCase() === em && i.id !== except) || S.people.some(p => (p.email || '').toLowerCase() === em && p.id !== except) },
  }
}
