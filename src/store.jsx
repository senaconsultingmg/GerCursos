import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { loadState, fetchState, createState, saveState } from './lib/api.js'
import { seed } from './lib/seed.js'
import { model } from './lib/util.js'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

const SESS_KEY = 'gercursos-sessao'
const CACHE_KEY = 'gercursos-cache'
const readLS = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
const writeLS = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)) } catch { /* sem armazenamento local */ } }

export function StoreProvider({ children }) {
  const [S, setS] = useState(null)
  const [sync, setSync] = useState({ st: 'loading' })
  const [sess, setSessRaw] = useState(() => readLS(SESS_KEY)) // { tipo: 'candidato'|'admin'|'professor', id }
  const [view, setView] = useState(null)
  const [pub, setPub] = useState('login')
  const [toastMsg, setToastMsg] = useState('')
  const [modal, setModal] = useState(null)
  const [ui, setUi] = useState({ course: 'c1', turma: null, sort: 'dist', fil: 'all', msgF: { cur: 'all', et: 'all', st: 'all', q: '' }, dest: [], draft: { ass: '', corpo: '' }, loginEmail: '', resetFor: null })

  const rec = useRef({ id: null, updatedAt: 0 })
  const stateRef = useRef(null)
  const pending = useRef(false)
  const timer = useRef()
  const toastTimer = useRef()
  stateRef.current = S

  const toast = useCallback(t => { setToastMsg(t); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToastMsg(''), 3000) }, [])
  const setSess = useCallback(s => { writeLS(SESS_KEY, s); setSessRaw(s); setView(null) }, [])
  const upd = useCallback(patch => setUi(u => ({ ...u, ...(typeof patch === 'function' ? patch(u) : patch) })), [])

  const flush = useCallback(async () => {
    const data = stateRef.current
    if (!data) return
    writeLS(CACHE_KEY, data)
    setSync({ st: 'saving' })
    try {
      if (!rec.current.id) rec.current = await createState(data)
      else rec.current.updatedAt = await saveState(rec.current.id, data)
      pending.current = false
      setSync({ st: 'ok', at: new Date() })
    } catch (e) {
      setSync({ st: 'error', msg: e.message })
    }
  }, [])

  // Altera o estado com uma função que recebe uma cópia (rascunho) e agenda o salvamento
  const mutate = useCallback(fn => {
    setS(prev => { const d = structuredClone(prev); fn(d); return d })
    pending.current = true
    clearTimeout(timer.current)
    timer.current = setTimeout(flush, 600)
  }, [flush])

  const replaceAll = useCallback(data => { setS(data); pending.current = true; clearTimeout(timer.current); timer.current = setTimeout(flush, 100) }, [flush])

  // Carga inicial: MockAPI → se vazio, cria com os dados de exemplo
  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const r = await loadState()
        if (!alive) return
        if (r) { rec.current = { id: r.id, updatedAt: r.updatedAt }; setS(r.data); setSync({ st: 'ok', at: new Date() }) }
        else {
          const d = seed(); setS(d); stateRef.current = d
          rec.current = await createState(d)
          const first = await loadState() // outra pessoa pode ter criado antes: adota o registro mais antigo
          if (first && first.id !== rec.current.id && alive) { rec.current = { id: first.id, updatedAt: first.updatedAt }; setS(first.data) }
          setSync({ st: 'ok', at: new Date() })
        }
      } catch (e) {
        if (!alive) return
        setS(readLS(CACHE_KEY) || seed())
        setSync({ st: 'error', msg: 'Sem conexão com o MockAPI: usando dados deste navegador. ' + e.message })
      }
    })()
    return () => { alive = false }
  }, [])

  // A cada 15 s, busca alterações feitas por outras pessoas (se não houver edição local pendente)
  useEffect(() => {
    const t = setInterval(async () => {
      if (pending.current || !rec.current.id || document.visibilityState !== 'visible') return
      try {
        const r = await fetchState(rec.current.id)
        if (r.updatedAt > rec.current.updatedAt && !pending.current) { rec.current.updatedAt = r.updatedAt; setS(r.data) }
      } catch { /* tenta de novo no próximo ciclo */ }
    }, 15000)
    return () => clearInterval(t)
  }, [])

  const M = useMemo(() => (S ? model(S) : null), [S])
  const me = S && sess?.tipo === 'candidato' ? M.P(sess.id) : null
  const prof = S && sess?.tipo === 'professor' ? S.instr.find(i => i.id === sess.id) : null

  // Sessão inválida (ex.: dados restaurados) → volta para o login
  useEffect(() => {
    if (!S || !sess) return
    if ((sess.tipo === 'candidato' && !me) || (sess.tipo === 'professor' && !prof)) setSess(null)
  }, [S, sess, me, prof, setSess])

  const openModal = useCallback((node, wide) => setModal({ node, wide }), [])
  const closeModal = useCallback(() => setModal(null), [])

  const value = { S, M, sync, sess, setSess, me, prof, view, setView, pub, setPub, toast, toastMsg, modal, openModal, closeModal, mutate, replaceAll, ui, upd, flush }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
