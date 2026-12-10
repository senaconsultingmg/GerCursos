import { useEffect, useState } from 'react'
import { useStore } from '../store.jsx'
import { FileBtn, Tag } from '../components/ui.jsx'
import { addMail, fd, today, uid } from '../lib/util.js'

// Turmas do instrutor logado que já estão em execução
function useTurma() {
  const { S, prof, ui, upd } = useStore()
  const ts = S.courses.filter(c => prof.cursos.includes(c.id) && S.apps.some(a => a.c === c.id && a.etapa >= 4))
  const cur = ts.find(c => c.id === ui.turma) || ts[0]
  useEffect(() => { if (cur && cur.id !== ui.turma) upd({ turma: cur.id }) }, [cur?.id]) // eslint-disable-line
  const sel = (
    <label className="f" style={{ marginBottom: 14, maxWidth: 360 }}>Turma
      <select value={cur?.id || ''} onChange={e => upd({ turma: e.target.value })}>{ts.map(c => <option key={c.id} value={c.id}>{c.nome}{c.encerrada ? ' (encerrada)' : ''}</option>)}</select></label>
  )
  return { c: cur, sel }
}
const SemTurma = () => <div className="card">Você ainda não tem turmas em andamento. Quando uma turma sua começar, ela aparece aqui.</div>

export function Chamada() {
  const { S, M, mutate, toast } = useStore()
  const { c, sel } = useTurma()
  const [data, setData] = useState(today())
  const A = (c && S.aulas[c.id]) || { datas: [], pres: {}, evals: [] }
  const [pres, setPres] = useState({})
  useEffect(() => { setPres({ ...(A.pres[data] || {}) }) }, [data, c?.id]) // eslint-disable-line
  if (!c) return <SemTurma />
  const al = M.alunos(c.id)
  const salvar = () => {
    mutate(d => {
      const X = d.aulas[c.id] || (d.aulas[c.id] = { datas: [], pres: {}, evals: [] })
      X.pres[data] = Object.fromEntries(Object.entries(pres).filter(([, v]) => v))
      if (!X.datas.includes(data)) { X.datas.push(data); X.datas.sort() }
    })
    toast('Chamada de ' + fd(data) + ' salva')
  }
  return (
    <>
      {sel}
      <div className="side">
        <div className="card">
          <div className="row" style={{ justifyContent: 'space-between' }}><label className="f">Data da aula<input type="date" value={data} onChange={e => setData(e.target.value)} /></label><Tag>{al.length} alunos</Tag></div>
          <div style={{ marginTop: 10 }}>
            {al.map(p => <label key={p.id} className="att doc"><span>{p.nome}</span><input type="checkbox" className="chk" disabled={c.encerrada} checked={!!pres[p.id]} onChange={e => setPres(x => ({ ...x, [p.id]: e.target.checked ? 1 : 0 }))} /></label>)}
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn" disabled={c.encerrada} onClick={salvar}>Salvar chamada</button>
            <button className="btn gh" disabled={c.encerrada} onClick={() => setPres(Object.fromEntries(al.map(p => [p.id, 1])))}>Marcar todos</button>
          </div>
        </div>
        <aside className="card"><h3>Frequência</h3>
          {al.map(p => { const f = M.resumo(c.id, p.id).freq; return (
            <div key={p.id} style={{ margin: '8px 0' }}><div className="row" style={{ justifyContent: 'space-between' }}><span>{p.nome}</span><b>{f}%</b></div>
              <div className="meter"><i style={{ width: f + '%', background: f >= 75 ? 'var(--blue)' : 'var(--bad)' }} /></div></div>) })}
          <p className="hint">{A.datas.length} aulas registradas. Mínimo para aprovação: 75%.</p>
        </aside>
      </div>
    </>
  )
}

export function Avaliacoes() {
  const { S, M, mutate, toast } = useStore()
  const { c, sel } = useTurma()
  if (!c) return <SemTurma />
  const A = S.aulas[c.id] || { evals: [] }, al = M.alunos(c.id)
  const setNota = (eid, pid, v) => mutate(d => {
    const ev = d.aulas[c.id].evals.find(x => x.id === eid)
    if (v === '') delete ev.notas[pid]; else ev.notas[pid] = Math.max(0, Math.min(10, +v))
  })
  return (
    <>
      {sel}
      <div style={{ display: 'grid', gap: 18 }}>
        {A.evals.map(e => (
          <article key={e.id} className="card">
            <div className="row" style={{ justifyContent: 'space-between' }}><h3 style={{ margin: 0 }}>{e.nome}</h3><span className="mut">{fd(e.data)} · peso {e.peso}</span></div>
            <table className="stack"><thead><tr><th>Aluno</th><th>Nota (0 a 10)</th></tr></thead><tbody>
              {al.map(p => <tr key={p.id}><td>{p.nome}</td><td className="n">
                <input className="nota" type="number" min="0" max="10" step="0.1" disabled={c.encerrada} aria-label={'Nota de ' + p.nome}
                  defaultValue={e.notas[p.id] ?? ''} onBlur={ev => { const v = ev.target.value; if (String(e.notas[p.id] ?? '') !== v) { setNota(e.id, p.id, v); toast('Nota salva') } }} />
              </td></tr>)}
            </tbody></table>
            <div className="doc"><span>Comprovante: <b>{e.anexo || 'nenhum'}</b></span>
              <FileBtn label="Anexar comprovante" gh onFile={f => { mutate(d => { d.aulas[c.id].evals.find(x => x.id === e.id).anexo = f.name }); toast('Comprovante anexado') }} /></div>
          </article>
        ))}
        {!c.encerrada && (
          <form className="card" onSubmit={e => {
            e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)), form = e.currentTarget
            mutate(d => { const X = d.aulas[c.id] || (d.aulas[c.id] = { datas: [], pres: {}, evals: [] }); X.evals.push({ id: 'e' + uid(), nome: f.nome, data: f.data, peso: +f.peso || 1, notas: {}, anexo: '' }) })
            form.reset(); toast('Avaliação criada')
          }}>
            <h3>Nova avaliação</h3>
            <div className="fg">
              <label className="f">Nome<input name="nome" required placeholder="Ex.: Prova teórica" /></label>
              <label className="f">Data<input name="data" type="date" defaultValue={today()} /></label>
              <label className="f">Peso<input name="peso" type="number" min="1" defaultValue="1" /></label>
            </div>
            <button className="btn" style={{ marginTop: 12 }}>Criar avaliação</button>
          </form>
        )}
      </div>
    </>
  )
}

export function Encerrar() {
  const { S, M, mutate, toast } = useStore()
  const { c, sel } = useTurma()
  if (!c) return <SemTurma />
  const al = M.alunos(c.id)
  const encerrar = () => {
    mutate(d => {
      al.forEach(p => {
        const a = d.apps.find(x => x.c === c.id && x.p === p.id), r = M.resumo(c.id, p.id), ok = r.freq >= 75 && (+r.media || 0) >= 6
        a.final = M.finalDe(a); a.etapa = 5; a.st = ok ? 'aprovado' : 'reprovado'
        addMail(d, p.nome, ok ? 'Seu certificado está disponível – ' + c.nome : 'Encerramento da turma – ' + c.nome)
      })
      d.courses.find(x => x.id === c.id).encerrada = true
    })
    toast('Turma encerrada. Certificados e históricos emitidos.')
  }
  return (
    <>
      {sel}
      <div className="card scroll">
        <table className="stack"><thead><tr><th>Aluno</th><th>Frequência</th><th>Média</th><th>Resultado</th></tr></thead><tbody>
          {al.map(p => { const r = M.resumo(c.id, p.id), ok = r.freq >= 75 && (+r.media || 0) >= 6; return <tr key={p.id}><td>{p.nome}</td><td className="n">{r.freq}%</td><td className="n">{r.media ?? '—'}</td><td><Tag k={ok ? 'ok' : 'bad'}>{ok ? 'Aprovado(a)' : 'Não aprovado(a)'}</Tag></td></tr> })}
        </tbody></table>
        <p className="mut">Critério: frequência mínima de 75% e média ponderada ≥ 6,0.</p>
        {c.encerrada ? <Tag k="ok">Turma encerrada · certificados emitidos</Tag> : <button className="btn or" onClick={encerrar}>Encerrar turma e emitir certificados</button>}
      </div>
    </>
  )
}
