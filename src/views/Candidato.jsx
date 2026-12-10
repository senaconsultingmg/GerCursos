import { useEffect, useState } from 'react'
import { useStore } from '../store.jsx'
import { Dist, FileBtn, Rich, Tag, Trail } from '../components/ui.jsx'
import { PessoaFields, EndFields } from './Auth.jsx'
import { APP_ST, AREAS, ESCOLAS, REGIMES, ST, addMail, brl, courseStatus, endStr, fd, fts, geo, idStr, idade, now, perCap, plain, reqStr, salStr, today, uid, vStatus } from '../lib/util.js'

/* ---------- cursos ---------- */
export function Cursos() {
  const { S, M, me, setView, openModal } = useStore()
  const u = M.unread(me.id)
  return (
    <>
      {u > 0 && (
        <div className="card" style={{ marginBottom: 18, borderLeft: '5px solid var(--or)' }}>
          <div className="row" style={{ justifyContent: 'space-between' }}><b>Você tem {u} {u > 1 ? 'mensagens novas' : 'mensagem nova'} do instituto.</b><button className="btn sm or" onClick={() => setView('cmsg')}>Ler agora</button></div>
        </div>
      )}
      <div className="grid">
        {S.courses.filter(c => !c.encerrada).map(c => {
          const s = courseStatus(c), ja = S.apps.find(a => a.p === me.id && a.c === c.id)
          return (
            <article key={c.id} className="card course">
              <Tag k={ST[s][1]}>{ST[s][0]}</Tag>
              <h3>{c.nome}</h3>
              <p className="mut" style={{ margin: 0 }}>{plain(c.desc, 140)}</p>
              <dl className="kv">
                <dt>Inscrições</dt><dd>{fd(c.ini)} a {fd(c.fim)}</dd><dt>Vagas</dt><dd>{c.vagas}</dd>
                <dt>Início</dt><dd>{fd(c.inicio)} · {c.turno}</dd><dt>Carga</dt><dd>{c.ch} horas</dd>
                <dt>Local</dt><dd>{c.local}<br /><span className="mut">{c.end}</span></dd>
                {c.req && <><dt>Requisitos</dt><dd>{c.req}</dd></>}
              </dl>
              {c.renda && <Tag k="warn" style={{ alignSelf: 'flex-start' }}>Pede renda familiar</Tag>}
              <div><div className="mut" style={{ fontSize: 13, fontWeight: 700 }}>Distância da sua casa</div><Dist p={me} c={c} /></div>
              <div className="row" style={{ marginTop: 'auto' }}>
                <button className="btn gh" onClick={() => openModal(<CursoDetalhe id={c.id} />)}>Ver detalhes</button>
                {ja ? <button className="btn gh" onClick={() => setView('inscricoes')}>Já inscrito · ver etapa</button>
                  : s === 'abertas' ? <Inscrever c={c} /> : <button className="btn" disabled>{s === 'breve' ? 'Abre em ' + fd(c.ini) : 'Inscrições encerradas'}</button>}
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}

function Inscrever({ c }) {
  const { me, mutate, toast, closeModal } = useStore()
  return <button className="btn or" onClick={() => {
    mutate(d => { d.apps.push({ id: 'a' + uid(), p: me.id, c: c.id, etapa: 0, st: 'ativo' }); addMail(d, me.nome, 'Inscrição recebida – ' + c.nome) })
    closeModal()
    toast(c.renda ? 'Inscrição feita! Este curso pede renda familiar: veja “Minha família”.' : 'Inscrição feita! Enviamos a confirmação por e-mail.')
  }}>Quero me inscrever</button>
}

function CursoDetalhe({ id }) {
  const { S, M, me } = useStore()
  const c = M.C(id), s = courseStatus(c), ja = S.apps.some(a => a.p === me.id && a.c === c.id)
  return (
    <>
      <Tag k={ST[s][1]}>{ST[s][0]}</Tag>
      <h2 style={{ marginTop: 10 }}>{c.nome}</h2>
      <div className="mut">{c.local} · {c.end} · {fd(c.inicio)} · {c.ch}h</div>
      <Rich html={c.desc} style={{ margin: '14px 0' }} />
      {c.anexos?.length > 0 && <><h3>Arquivos do curso</h3><div className="chips">{c.anexos.map(a => <span key={a} className="chip">📎 {a}<span /></span>)}</div></>}
      <h3 style={{ marginTop: 16 }}>Documentos pedidos</h3>
      <table className="stack"><thead><tr><th>Documento</th><th>Exigência</th></tr></thead>
        <tbody>{c.docs.map(d => <tr key={d.k}><td>{M.dn(d.k)}</td><td>{reqStr(d)}</td></tr>)}</tbody></table>
      {c.renda && <p><b>Este curso pede a renda familiar.</b> Você vai informar quem mora com você e enviar, de cada pessoa: {c.docsFam.map(d => M.dn(d.k) + (d.obrig ? '' : ' (opcional)')).join(', ')}.</p>}
      {!ja && s === 'abertas' && <Inscrever c={c} />}
    </>
  )
}

/* ---------- minhas inscrições ---------- */
function Termo({ id }) {
  const { S, M, mutate, closeModal, toast } = useStore()
  const [ok, setOk] = useState(false)
  const a = S.apps.find(x => x.id === id), c = M.C(a.c)
  return (
    <>
      <h2>Termo de compromisso e regras do curso</h2><p><b>{c.nome}</b></p>
      <ol>
        <li>Frequência mínima de 75% das aulas para receber certificado.</li>
        <li>Faltas devem ser justificadas à coordenação em até 48 horas.</li>
        <li>Três faltas seguidas sem justificativa podem levar ao desligamento, e a vaga passa ao próximo candidato.</li>
        <li>Respeito às normas de convivência, uniforme e segurança da unidade.</li>
        <li>Autorizo o uso dos meus dados para acompanhamento pedagógico e prestação de contas, conforme o Aviso de Privacidade.</li>
      </ol>
      <label className="row" style={{ fontWeight: 700 }}><input type="checkbox" className="chk" checked={ok} onChange={e => setOk(e.target.checked)} /> Li, entendi e aceito o termo e as regras.</label>
      <button className="btn or" style={{ marginTop: 12 }} onClick={() => {
        if (!ok) { toast('Marque a caixa para confirmar a leitura'); return }
        const ts = now(); mutate(d => { const x = d.apps.find(y => y.id === id); x.termo = true; x.termoTs = ts }); closeModal(); toast('Termo aceito em ' + fts(ts))
      }}>Aceitar termo</button>
    </>
  )
}

export function Certificado({ id }) {
  const { S, M } = useStore()
  const a = S.apps.find(x => x.id === id), p = M.P(a.p), c = M.C(a.c)
  return (
    <>
      <div className="cert"><div className="mut">Instituto Ramacrisna</div><h2>Certificado</h2>
        <p style={{ fontSize: 18 }}>Certificamos que <b>{p.nome}</b> concluiu o curso de qualificação profissional <b>{c.nome}</b>, com carga horária de {c.ch} horas, realizado na {c.local}.</p>
        <p className="mut">Código de verificação: RMC-{a.id.toUpperCase()}-{c.id.toUpperCase()}</p></div>
      <p className="mut" style={{ fontSize: 13 }}>Na versão definitiva o certificado é gerado em PDF e fica guardado para consultas futuras do instituto.</p>
    </>
  )
}
export function Historico({ id }) {
  const { S, M } = useStore()
  const a = S.apps.find(x => x.id === id), p = M.P(a.p), c = M.C(a.c), f = M.finalDe(a)
  return (
    <>
      <h2>Histórico escolar</h2><p><b>{p.nome}</b> · {c.nome} · {c.ch}h</p>
      <table className="stack"><thead><tr><th>Avaliação</th><th>Nota</th></tr></thead><tbody>{f.evals.map(([n, v], i) => <tr key={i}><td>{n}</td><td className="n">{v}</td></tr>)}</tbody></table>
      <p>Frequência: <b>{f.freq}%</b> · Média final: <b>{f.media ?? '—'}</b> · Resultado: <b>{APP_ST[a.st][0]}</b></p>
    </>
  )
}

function NextStep({ a, p, c }) {
  const { M, mutate, toast, setView, openModal } = useStore()
  const go = v => <button className="btn gh" onClick={() => setView(v)}>{v === 'documentos' ? 'Enviar documentos' : 'Minha família'}</button>
  if (a.st === 'aprovado' || a.st === 'reprovado') return <><b>Turma concluída.</b><div className="row" style={{ marginTop: 10 }}><button className="btn" disabled={a.st !== 'aprovado'} onClick={() => openModal(<Certificado id={a.id} />)}>Ver certificado</button><button className="btn gh" onClick={() => openModal(<Historico id={a.id} />)}>Histórico escolar</button></div></>
  if (a.st === 'espera') return <>Você está na <b>lista de espera</b>. Se abrir uma vaga, avisaremos por e-mail.</>
  if (a.st === 'nao_sel' || a.st === 'desistente') return <>Esta inscrição foi encerrada ({APP_ST[a.st][0].toLowerCase()}).</>
  const fm = M.famMissing(p, c)
  if (a.etapa === 0) { const m = M.missing(p, c, 0); return <>Inscrição recebida. A análise para a pré-seleção começa após {fd(c.fim)}. {m.length ? 'Para manter a inscrição, envie: ' + m.join(', ') + '.' : 'Você já pode adiantar os documentos pedidos por este curso.'}<div className="row" style={{ marginTop: 10 }}>{go('documentos')}{c.renda && go('familia')}</div></> }
  if (a.etapa === 1) {
    const m = M.missing(p, c, 1)
    return <><b>Pré-seleção – prazo {fd(c.pre)}.</b> Confirme que continua interessado(a) e envie os documentos pedidos nesta etapa.
      <ul>{a.interesse ? <li>✓ Interesse confirmado</li> : <li>Confirmar interesse</li>}{m.length ? m.map(x => <li key={x}>Enviar: {x}</li>) : <li>✓ Documentos desta etapa enviados</li>}</ul>
      <div className="row">{!a.interesse && <button className="btn or" onClick={() => { mutate(d => { d.apps.find(x => x.id === a.id).interesse = true }); toast('Interesse confirmado') }}>Confirmo meu interesse</button>}{m.length > 0 && go('documentos')}</div></>
  }
  if (a.etapa === 2) {
    const m = M.missing(p, c, 2)
    return <><b>Seleção final – prazo máximo {fd(c.fin)}.</b> Envie toda a documentação obrigatória e aceite o termo de compromisso e as regras do curso.
      <ul>{m.length ? m.map(x => <li key={x}>Enviar: {x}</li>) : <li>✓ Documentação obrigatória completa</li>}{c.renda && (fm ? <li>Família: faltam {fm} documento(s) obrigatório(s) das pessoas da casa</li> : <li>✓ Família informada</li>)}{a.termo ? <li>✓ Termo aceito</li> : <li>Aceitar termo e regras</li>}</ul>
      <div className="row">{!a.termo && <button className="btn or" onClick={() => openModal(<Termo id={a.id} />)}>Ler e aceitar o termo</button>}{m.length > 0 && go('documentos')}{c.renda && fm > 0 && go('familia')}</div></>
  }
  if (a.etapa === 3) return <><b>Você foi selecionado(a)!</b><dl className="kv" style={{ marginTop: 8 }}><dt>Início</dt><dd>{fd(c.inicio)}</dd><dt>Horário</dt><dd>{c.turno}</dd><dt>Local</dt><dd>{c.local} – {c.end}</dd><dt>Levar</dt><dd>Documento com foto e caderno</dd></dl></>
  if (a.etapa === 4) { const r = M.resumo(c.id, p.id); return <><b>Curso em andamento.</b> Frequência: <b>{r.freq}%</b> · Média parcial: <b>{r.media ?? '—'}</b></> }
  return null
}

export function Inscricoes() {
  const { S, M, me, setView } = useStore()
  const list = S.apps.filter(a => a.p === me.id)
  if (!list.length) return <div className="card">Você ainda não tem inscrições. <button className="btn" onClick={() => setView('cursos')}>Ver cursos</button></div>
  return (
    <div style={{ display: 'grid', gap: 18 }}>
      {list.map(a => { const c = M.C(a.c), [l, k] = APP_ST[a.st]; return (
        <article key={a.id} className="card">
          <div className="row" style={{ justifyContent: 'space-between' }}><h3 style={{ margin: 0 }}>{c.nome}</h3><Tag k={k}>{l}</Tag></div>
          <div className="mut">{c.local} · início {fd(c.inicio)}</div>
          <Trail a={a} />
          <div className="action"><NextStep a={a} p={me} c={c} /></div>
        </article>) })}
    </div>
  )
}

/* ---------- mensagens ---------- */
export function CMsg() {
  const { M, me, mutate } = useStore()
  const list = M.myMsgs(me.id).slice().sort((a, b) => b.ts.localeCompare(a.ts))
  const [novas] = useState(() => new Set(list.filter(m => !m.lidas[me.id]).map(m => m.id)))
  useEffect(() => { if (novas.size) mutate(d => d.msgs.forEach(m => { if (m.dest.includes(me.id)) m.lidas[me.id] = 1 })) }, []) // eslint-disable-line
  if (!list.length) return <div className="card">Nenhuma mensagem por enquanto.</div>
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {list.map(m => (
        <article key={m.id} className={'card msg ' + (novas.has(m.id) ? 'new' : '')}>
          <div className="row" style={{ justifyContent: 'space-between' }}><h3 style={{ margin: 0 }}>{m.ass}</h3><span className="row">{novas.has(m.id) && <Tag k="or">Nova</Tag>}<span className="mut" style={{ fontSize: 14 }}>{fd(m.ts.split(' ')[0])}</span></span></div>
          <Rich html={m.corpo} />
          <div className="mut" style={{ fontSize: 13 }}>Enviada também para {me.email || 'seu e-mail'}</div>
        </article>
      ))}
    </div>
  )
}

/* ---------- vagas de emprego ---------- */
export function VagaCard({ v }) {
  const st = vStatus(v)
  return (
    <article className={'card vaga ' + (st === 'encerrada' ? 'enc' : '')}>
      <div className="row" style={{ justifyContent: 'space-between' }}><span className="row"><Tag>{v.regime}</Tag><Tag>{v.area}</Tag></span>{st === 'aberta' ? <Tag k="or">Recebendo currículos</Tag> : <Tag>Encerrada</Tag>}</div>
      <h3>{v.cargo}</h3><div className="mut">{v.empresa} · {v.cidade}</div>
      <dl className="kv"><dt>Salário</dt><dd>{salStr(v)}</dd><dt>Idade</dt><dd>{idStr(v)}</dd>{v.esc && <><dt>Escolaridade</dt><dd>{v.esc}</dd></>}<dt>Publicada</dt><dd>{fd(v.abre)}</dd><dt>Currículos até</dt><dd>{v.limite ? fd(v.limite) : 'Até preencher a vaga'}</dd></dl>
      {v.desc && <Rich html={v.desc} />}
      {st === 'aberta'
        ? <div className="action"><b>Como se candidatar</b><div>{v.como}</div><div style={{ marginTop: 6 }}>E-mail: <a href={'mailto:' + v.email}>{v.email}</a><br />Telefone: <b style={{ whiteSpace: 'nowrap' }}>{v.tel}</b></div></div>
        : <div className="mut" style={{ fontSize: 14 }}>Encerrada em {fd(v.encerradaEm || v.limite)}.</div>}
    </article>
  )
}

export function Vagas() {
  const { S, me } = useStore()
  const [f, setF] = useState({ q: '', area: 'all', cid: 'all', sal: '0', reg: 'all', idade: false, enc: false })
  const set = k => e => setF(x => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const age = idade(me.nasc), q = f.q.trim().toLowerCase(), hoje = today()
  const cids = [...new Set(S.vagas.map(v => v.cidade))].sort()
  const list = S.vagas.filter(v => v.abre <= hoje && (f.enc || vStatus(v) === 'aberta'))
    .filter(v => !q || (v.cargo + ' ' + v.area + ' ' + v.empresa).toLowerCase().includes(q))
    .filter(v => f.area === 'all' || v.area === f.area).filter(v => f.cid === 'all' || v.cidade === f.cid)
    .filter(v => +f.sal === 0 || (v.sal || 0) >= +f.sal).filter(v => f.reg === 'all' || v.regime === f.reg)
    .filter(v => !f.idade || age == null || ((!v.idMin || age >= v.idMin) && (!v.idMax || age <= v.idMax)))
    .sort((a, b) => (vStatus(a) === 'aberta' ? 0 : 1) - (vStatus(b) === 'aberta' ? 0 : 1) || b.abre.localeCompare(a.abre))
  return (
    <>
      <div className="card" style={{ marginBottom: 16, borderLeft: '5px solid var(--or)' }}><b>O instituto apenas divulga estas vagas.</b> Para se candidatar, entre em contato direto com a empresa pelo e-mail ou telefone de cada vaga.</div>
      <div className="vf">
        <label className="f">Cargo ou função<input value={f.q} onChange={set('q')} placeholder="Ex.: auxiliar, cozinha…" /></label>
        <label className="f">Área<select value={f.area} onChange={set('area')}><option value="all">Todas</option>{AREAS.map(a => <option key={a}>{a}</option>)}</select></label>
        <label className="f">Região<select value={f.cid} onChange={set('cid')}><option value="all">Todas</option>{cids.map(c => <option key={c}>{c}</option>)}</select></label>
        <label className="f">Salário mínimo<select value={f.sal} onChange={set('sal')}>{[['0', 'Qualquer'], ['1000', 'A partir de R$ 1.000'], ['1500', 'A partir de R$ 1.500'], ['2000', 'A partir de R$ 2.000'], ['3000', 'A partir de R$ 3.000']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label className="f">Regime<select value={f.reg} onChange={set('reg')}><option value="all">Todos</option>{REGIMES.map(r => <option key={r}>{r}</option>)}</select></label>
        <div style={{ display: 'grid', gap: 6, gridColumn: 'span 2' }}>
          <label className="row" style={{ fontSize: 14, fontWeight: 700, flexWrap: 'nowrap' }}><input type="checkbox" className="chk" checked={f.idade} onChange={set('idade')} /> Só para minha idade{age != null ? ` (${age} anos)` : ''}</label>
          <label className="row" style={{ fontSize: 14, fontWeight: 700, flexWrap: 'nowrap' }}><input type="checkbox" className="chk" checked={f.enc} onChange={set('enc')} /> Mostrar encerradas</label>
        </div>
      </div>
      <p className="mut" style={{ margin: '0 0 12px' }}>{list.length} vaga(s) encontrada(s)</p>
      {list.length ? <div className="grid">{list.map(v => <VagaCard key={v.id} v={v} />)}</div> : <div className="card">Nenhuma vaga com esses filtros. Tente limpar algum filtro.</div>}
    </>
  )
}

/* ---------- meu cadastro ---------- */
export function Cadastro() {
  const { M, me: p, mutate, toast, setView } = useStore()
  return (
    <form className="card" onSubmit={e => {
      e.preventDefault()
      const f = Object.fromEntries(new FormData(e.currentTarget))
      if (M.emailUsado(f.email, p.id)) { toast('Este e-mail já está em uso'); return }
      mutate(d => {
        const x = d.people.find(y => y.id === p.id)
        ;['nome', 'apelido', 'nasc', 'tel', 'email', 'cpf', 'esc', 'cep', 'rua', 'num', 'comp', 'bairro', 'cidade'].forEach(k => (x[k] = (f[k] || '').trim()))
        x.uf = (f.uf || '').trim().toUpperCase(); x.end = endStr(x); Object.assign(x, geo(x.cidade, x.bairro)); x.renda = +f.renda || 0
        x.cons = { priv: !!f.priv, email: !!f.cmail, ts: now() }
      })
      toast('Cadastro salvo. Distâncias recalculadas.')
    }}>
      <h3>Dados pessoais</h3><PessoaFields p={p} />
      <div className="fg" style={{ marginTop: 14 }}>
        <label className="f">CPF (opcional nesta etapa)<input name="cpf" inputMode="numeric" defaultValue={p.cpf} /></label>
        <label className="f">Sua renda mensal (R$)<input name="renda" type="number" min="0" step="0.01" defaultValue={p.renda} /></label>
        <label className="f">Escolaridade<select name="esc" defaultValue={p.esc || ''}><option value="">Selecione</option>{ESCOLAS.map(o => <option key={o}>{o}</option>)}</select></label>
      </div>
      <h3 style={{ marginTop: 18 }}>Endereço</h3>
      {!p.rua && <p className="hint">Seu endereço atual: {p.end}. Preencha os campos abaixo para atualizar.</p>}
      <EndFields p={p} />
      <label className="row" style={{ fontWeight: 700 }}><input type="checkbox" className="chk" name="priv" defaultChecked={p.cons?.priv} required /> Li e concordo com o <a href="#" onClick={e => { e.preventDefault(); setView('privacidade') }}>Aviso de Privacidade</a> (obrigatório)</label>
      <label className="row"><input type="checkbox" className="chk" name="cmail" defaultChecked={p.cons?.email} /> Quero receber avisos sobre novos cursos e vagas por e-mail (opcional)</label>
      <div style={{ marginTop: 14 }}><button className="btn">Salvar cadastro</button></div>
    </form>
  )
}

/* ---------- documentos ---------- */
const StTag = ({ d }) => <Tag k={d.st === 'validado' ? 'ok' : d.st === 'recusado' ? 'bad' : ''}>{d.st}</Tag>
function DocRow({ label, d, sub, onFile }) {
  return (
    <div className="doc">
      <div><b>{label}</b>{sub && <div style={{ fontSize: 14 }}>{sub}</div>}<div className="mut" style={{ fontSize: 14 }}>{d ? <>{d.arq} · <StTag d={d} /></> : 'Não enviado'}</div></div>
      <FileBtn label={d ? 'Substituir' : 'Anexar'} gh={!!d} accept=".pdf,.jpg,.jpeg,.png" onFile={onFile} />
    </div>
  )
}
export { StTag }

export function Documentos() {
  const { M, me: p, mutate, toast, setView } = useStore()
  const map = new Map()
  for (const a of M.myActive(p.id)) { const c = M.C(a.c); for (const d of c.docs) { if (!map.has(d.k)) map.set(d.k, []); map.get(d.k).push({ c, d }) } }
  if (!map.size) return <div className="card">Inscreva-se em um curso para ver quais documentos ele pede. <button className="btn" onClick={() => setView('cursos')}>Ver cursos</button></div>
  const ent = [...map.entries()].sort((x, y) => y[1].some(r => r.d.obrig) - x[1].some(r => r.d.obrig))
  const pend = ent.filter(([k, r]) => r.some(x => x.d.obrig) && !p.docs[k]).length
  const up = k => f => { mutate(d => { d.people.find(y => y.id === p.id).docs[k] = { arq: f.name, st: 'enviado' } }); toast('Arquivo anexado: ' + f.name) }
  return (
    <div className="side">
      <div className="card">
        {ent.map(([k, rs]) => <DocRow key={k} label={M.dn(k)} d={p.docs[k]} onFile={up(k)} sub={rs.map(r => <Tag key={r.c.id} k={r.d.obrig ? '' : 'warn'} style={{ margin: '2px 4px 2px 0' }}>{r.c.nome}: {reqStr(r.d)}</Tag>)} />)}
      </div>
      <aside className="card">
        <div className="stat">{pend}</div><div className="mut">documento(s) obrigatório(s) ainda não enviado(s)</div>
        <p style={{ fontSize: 14 }}>Cada curso define o que é obrigatório e em qual etapa. Documentos opcionais ajudam na análise, mas não impedem sua inscrição.</p>
        <p style={{ fontSize: 14 }}>Aceitos: PDF, JPG ou PNG até 10 MB.</p>
        <p className="hint">Ambiente de teste: só o nome do arquivo é registrado. Na versão definitiva os arquivos ficam em armazenamento privado.</p>
      </aside>
    </div>
  )
}

/* ---------- família ---------- */
export function Familia() {
  const { M, me: p, mutate, toast } = useStore()
  const cs = M.myActive(p.id).map(a => M.C(a.c)).filter(c => c.renda), req = new Map()
  cs.forEach(c => c.docsFam.forEach(d => { const o = req.get(d.k); if (!o || d.obrig) req.set(d.k, d) }))
  const tot = (+p.renda || 0) + p.familia.reduce((s, m) => s + (+m.renda || 0), 0)
  const up = (mid, k) => f => { mutate(d => { d.people.find(y => y.id === p.id).familia.find(m => m.id === mid).docs[k] = { arq: f.name, st: 'enviado' } }); toast('Arquivo anexado: ' + f.name) }
  return (
    <div className="side">
      <div style={{ display: 'grid', gap: 14 }}>
        {p.familia.map(m => (
          <article key={m.id} className="card">
            <div className="row" style={{ justifyContent: 'space-between' }}><h3 style={{ margin: 0 }}>{m.nome}</h3><Tag>{m.par}</Tag></div>
            <div className="mut">Renda mensal: {brl(m.renda)}</div>
            {[...req.values()].map(d => <DocRow key={d.k} label={M.dn(d.k)} d={m.docs[d.k]} onFile={up(m.id, d.k)} sub={<Tag k={d.obrig ? '' : 'warn'}>{d.obrig ? 'Obrigatório' : 'Opcional'}</Tag>} />)}
            <button className="btn sm gh" style={{ marginTop: 8 }} onClick={() => mutate(d => { const x = d.people.find(y => y.id === p.id); x.familia = x.familia.filter(y => y.id !== m.id) })}>Remover</button>
          </article>
        ))}
        <form className="card" onSubmit={e => {
          e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)), form = e.currentTarget
          mutate(d => { d.people.find(y => y.id === p.id).familia.push({ id: uid(), nome: f.nome, par: f.par, nasc: f.nasc, renda: +f.renda || 0, docs: {} }) })
          form.reset(); toast('Pessoa adicionada')
        }}>
          <h3>Adicionar pessoa que mora com você</h3>
          <div className="fg">
            <label className="f">Nome<input name="nome" required /></label>
            <label className="f">Parentesco<select name="par">{['Mãe', 'Pai', 'Irmão(ã)', 'Filho(a)', 'Cônjuge', 'Avô(ó)', 'Tio(a)', 'Outro'].map(o => <option key={o}>{o}</option>)}</select></label>
            <label className="f">Data de nascimento<input name="nasc" type="date" /></label>
            <label className="f">Renda mensal (R$)<input name="renda" type="number" min="0" step="0.01" defaultValue="0" /></label>
          </div>
          <button className="btn" style={{ marginTop: 12 }}>Adicionar</button>
        </form>
      </div>
      <aside className="card">
        <div className="mut" style={{ fontSize: 14 }}>Pedido por: {cs.map(c => c.nome).join(', ')}</div>
        <div className="mut" style={{ marginTop: 10 }}>Pessoas na casa</div><div className="stat">{p.familia.length + 1}</div>
        <div className="mut" style={{ marginTop: 10 }}>Renda familiar</div><div className="stat">{brl(tot)}</div>
        <div className="mut" style={{ marginTop: 10 }}>Renda per capita</div><div className="stat" style={{ color: 'var(--or)' }}>{brl(perCap(p))}</div>
      </aside>
    </div>
  )
}

/* ---------- privacidade ---------- */
export function Privacidade() {
  const { toast, setView } = useStore()
  return (
    <div className="side">
      <div className="card">
        <h3>Aviso de Privacidade (resumo)</h3>
        <p><b>Quem trata seus dados:</b> Instituto Ramacrisna (controlador). Encarregado (DPO): dpo@exemplo.org.br.</p>
        <p><b>Para quê:</b> avaliar sua inscrição, calcular a distância até o curso, analisar a situação socioeconômica da família quando o curso exigir, enviar avisos sobre o processo, emitir certificado e prestar contas.</p>
        <p><b>Dados de familiares:</b> só são pedidos quando o curso exige renda familiar. Você declara que informou as pessoas da casa.</p>
        <p><b>Por quanto tempo:</b> candidatos não selecionados têm documentos apagados 12 meses após o fim do processo. Certificado e histórico ficam guardados para consulta futura.</p>
        <p><b>Com quem compartilhamos:</b> provedores de hospedagem e e-mail, e financiadores apenas com dados agregados ou quando exigido.</p>
      </div>
      <aside className="card"><h3>Seus direitos</h3>
        <div style={{ display: 'grid', gap: 10 }}>
          <button className="btn gh" onClick={() => toast('Uma cópia dos seus dados será enviada para seu e-mail.')}>Receber cópia dos meus dados</button>
          <button className="btn gh" onClick={() => setView('cadastro')}>Corrigir meus dados</button>
          <button className="btn gh" onClick={() => toast('Consentimento para e-mails de divulgação revogado.')}>Revogar e-mails de divulgação</button>
          <button className="btn bad" onClick={() => toast('Pedido de exclusão registrado. O instituto responde em até 15 dias.')}>Pedir exclusão da conta</button>
        </div>
      </aside>
    </div>
  )
}
