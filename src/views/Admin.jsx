import { useRef, useState } from 'react'
import { useStore } from '../store.jsx'
import { Dist, FileBtn, Rich, RichEditor, Tag } from '../components/ui.jsx'
import { StTag } from './Candidato.jsx'
import { APP_ST, AREAS, CIDADES, ESCOLAS, ETAPAS, REGIMES, ST, addMail, brl, clean, courseStatus, fd, fts, genPw, idade, km, now, perCap, plain, reqStr, salStr, today, uid, vStatus } from '../lib/util.js'

const fdata = e => Object.fromEntries(new FormData(e.currentTarget))
const Th = ({ cols }) => <thead><tr>{cols.map(c => <th key={c}>{c}</th>)}</tr></thead>

/* ================= cursos ================= */
export function ACursos() {
  const { S, M, openModal, upd, setView } = useStore()
  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14 }}><span className="mut">{S.courses.length} cursos</span><button className="btn or" onClick={() => openModal(<CourseForm />, true)}>+ Novo curso</button></div>
      <div className="card scroll"><table className="stack"><Th cols={['Curso', 'Inscrições', 'Situação', 'Documentos', 'Renda familiar', 'Inscritos', 'Vagas preenchidas', '']} /><tbody>
        {S.courses.map(c => { const s = courseStatus(c); return (
          <tr key={c.id}>
            <td><b>{c.nome}</b><div className="mut" style={{ fontSize: 13 }}>{c.local}</div></td><td>{fd(c.ini)} a {fd(c.fim)}</td><td><Tag k={ST[s][1]}>{ST[s][0]}</Tag></td>
            <td>{c.docs.filter(d => d.obrig).length} obrig. · {c.docs.filter(d => !d.obrig).length} opc.</td><td>{c.renda ? <Tag k="warn">Exige</Tag> : <span className="mut">Não</span>}</td>
            <td className="n">{S.apps.filter(a => a.c === c.id).length}</td><td className="n">{M.vagasOcup(c)}/{c.vagas}</td>
            <td><div className="row"><button className="btn sm gh" onClick={() => openModal(<CourseForm id={c.id} />, true)}>Editar</button><button className="btn sm" onClick={() => { upd({ course: c.id }); setView('candidatos') }}>Candidatos</button></div></td>
          </tr>) })}
      </tbody></table></div>
    </>
  )
}

const DOC_OPTS = [['', 'Não pedir'], ['op', 'Opcional'], ['0', 'Obrigatório na inscrição'], ['1', 'Obrigatório na pré-seleção'], ['2', 'Obrigatório na seleção final']]
const FAM_OPTS = [['', 'Não pedir'], ['op', 'Opcional'], ['ob', 'Obrigatório']]

function CourseForm({ id }) {
  const { S, M, mutate, closeModal, toast } = useStore()
  const c = id ? M.C(id) : { nome: '', local: '', end: '', lat: -19.95, lng: -44.15, vagas: 20, ini: today(), fim: '', pre: '', fin: '', inicio: '', ch: 100, turno: '', desc: '', req: '', anexos: [], renda: false, docs: [{ k: 'rg', obrig: true, etapa: 1 }, { k: 'cpf', obrig: true, etapa: 1 }], docsFam: [] }
  const [anexos, setAnexos] = useState(c.anexos || [])
  const [renda, setRenda] = useState(!!c.renda)
  const [extra, setExtra] = useState([]) // novos tipos de documento [{k,nome}]
  const [novo, setNovo] = useState('')
  const ed = useRef()
  const cat = { ...S.cat, ...Object.fromEntries(extra.map(x => [x.k, x.nome])) }
  const docVal = k => { const d = c.docs.find(x => x.k === k); return d ? (d.obrig ? String(d.etapa) : 'op') : extra.some(x => x.k === k) ? 'op' : '' }
  const famVal = k => { const d = (c.docsFam || []).find(x => x.k === k); return d ? (d.obrig ? 'ob' : 'op') : '' }
  const F = [['nome', 'Nome do curso'], ['local', 'Unidade'], ['end', 'Endereço do curso'], ['lat', 'Latitude', 'number'], ['lng', 'Longitude', 'number'], ['vagas', 'Vagas', 'number'], ['ch', 'Carga horária (h)', 'number'], ['turno', 'Turno e horário'], ['req', 'Requisitos'], ['ini', 'Início das inscrições', 'date'], ['fim', 'Fim das inscrições', 'date'], ['pre', 'Prazo da pré-seleção', 'date'], ['fin', 'Prazo da seleção final', 'date'], ['inicio', 'Início das aulas', 'date']]
  const submit = e => {
    e.preventDefault()
    const f = fdata(e), o = {}
    for (const [k, , t] of F) o[k] = t === 'number' ? +f[k] : f[k]
    o.desc = clean(ed.current.innerHTML); o.anexos = anexos; o.renda = renda
    o.docs = Object.keys(cat).map(k => { const v = f['doc_' + k]; return !v ? null : v === 'op' ? { k, obrig: false, etapa: 2 } : { k, obrig: true, etapa: +v } }).filter(Boolean)
    o.docsFam = renda ? Object.keys(cat).map(k => { const v = f['fam_' + k]; return v ? { k, obrig: v === 'ob' } : null }).filter(Boolean) : []
    if (renda && !o.docsFam.length) { toast('Escolha ao menos um documento para os familiares'); return }
    mutate(d => { extra.forEach(x => (d.cat[x.k] = x.nome)); if (id) Object.assign(d.courses.find(x => x.id === id), o); else d.courses.push({ id: 'c' + uid(), ...o }) })
    closeModal(); toast('Curso salvo')
  }
  return (
    <>
      <h2>{id ? 'Editar curso' : 'Novo curso'}</h2>
      <form onSubmit={submit}>
        <h3>Dados e prazos</h3>
        <div className="fg">{F.map(([k, l, t]) => <label key={k} className="f">{l}<input name={k} type={t || 'text'} step="any" defaultValue={c[k]} required={['nome', 'end'].includes(k)} /></label>)}</div>
        <p className="hint">Na versão definitiva, latitude e longitude são preenchidas automaticamente pelo endereço (OpenStreetMap / Nominatim).</p>
        <h3 style={{ marginTop: 18 }}>Descrição do curso</h3>
        <RichEditor initial={c.desc} edRef={ed} ph="Descreva o curso: o que se aprende, público, oportunidades…" />
        <h3 style={{ marginTop: 18 }}>Arquivos anexos</h3>
        <div className="row"><div className="chips">{anexos.length ? anexos.map((a, i) => <span key={i} className="chip">📎 {a}<button type="button" aria-label={'Remover ' + a} onClick={() => setAnexos(x => x.filter((_, j) => j !== i))}>×</button></span>) : <span className="mut" style={{ fontSize: 14 }}>Nenhum arquivo (ementa, edital, cronograma…)</span>}</div>
          <FileBtn label="+ Anexar arquivo" gh multiple onFile={fs => setAnexos(x => [...x, ...fs.map(f => f.name)])} /></div>
        <h3 style={{ marginTop: 18 }}>Documentos do candidato</h3>
        <p className="hint" style={{ marginTop: 0 }}>Escolha o que pedir e a partir de qual etapa passa a ser obrigatório.</p>
        <div className="scroll"><table className="cfg"><Th cols={['Documento', 'Exigência']} /><tbody>
          {Object.keys(cat).map(k => <tr key={k}><td>{cat[k]}</td><td><select name={'doc_' + k} defaultValue={docVal(k)} aria-label={'Exigência de ' + cat[k]}>{DOC_OPTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></td></tr>)}
        </tbody></table></div>
        <div className="row" style={{ marginTop: 8 }}>
          <input className="in" value={novo} onChange={e => setNovo(e.target.value)} placeholder="Outro documento (ex.: Carteira de vacinação)" style={{ flex: 1, border: '1.5px solid var(--line)', borderRadius: 10, padding: '10px 12px', minHeight: 44, background: 'var(--card)', color: 'var(--ink)' }} />
          <button type="button" className="btn sm" onClick={() => { const n = novo.trim(); if (!n) return; setExtra(x => [...x, { k: 'x' + uid(), nome: n }]); setNovo(''); toast('Tipo de documento criado: ' + n) }}>Adicionar tipo</button>
        </div>
        <h3 style={{ marginTop: 18 }}>Renda familiar</h3>
        <label className="row" style={{ fontWeight: 700 }}><input type="checkbox" className="chk" checked={renda} onChange={e => setRenda(e.target.checked)} /> Este curso exige comprovação de renda familiar</label>
        {renda && <>
          <p className="hint">O candidato verá a área “Minha família” e enviará estes documentos de cada pessoa da casa:</p>
          <div className="scroll"><table className="cfg"><Th cols={['Documento do familiar', 'Exigência']} /><tbody>
            {Object.keys(cat).map(k => <tr key={k}><td>{cat[k]}</td><td><select name={'fam_' + k} defaultValue={famVal(k)} aria-label={'Exigência de ' + cat[k] + ' para familiares'}>{FAM_OPTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></td></tr>)}
          </tbody></table></div>
        </>}
        <div className="row" style={{ marginTop: 18 }}><button className="btn or">Salvar curso</button></div>
      </form>
    </>
  )
}

/* ================= candidatos ================= */
export function Candidatos() {
  const { S, M, ui, upd, mutate, toast, openModal, setView } = useStore()
  const c = M.C(ui.course) || S.courses[0]
  const sort = !c.renda && ui.sort === 'renda' ? 'dist' : ui.sort
  let rows = S.apps.filter(a => a.c === c.id).map(a => ({ a, p: M.P(a.p), d: km(M.P(a.p), c), pc: perCap(M.P(a.p)) })).filter(r => r.p)
  if (ui.fil !== 'all') rows = rows.filter(r => String(r.a.etapa) === ui.fil)
  rows.sort((x, y) => (sort === 'dist' ? x.d - y.d : sort === 'renda' ? x.pc - y.pc : x.a.etapa - y.a.etapa))
  const esp = S.apps.filter(a => a.c === c.id && a.st === 'espera').length, temDesist = S.apps.some(a => a.c === c.id && a.st === 'desistente')
  const act = (aid, fn, msg) => mutate(d => { const a = d.apps.find(x => x.id === aid); const nome = M.P(a.p).nome; fn(a); addMail(d, nome, msg(a)) })
  const proximo = () => {
    const ord = (x, y) => (c.renda ? perCap(M.P(x.p)) - perCap(M.P(y.p)) : 0) || km(M.P(x.p), c) - km(M.P(y.p), c)
    const ap = S.apps.filter(a => a.c === c.id && a.st === 'espera').sort(ord)[0]
    if (!ap) return
    const etapa = S.apps.some(a => a.c === c.id && a.etapa === 4) ? 4 : 3
    act(ap.id, a => { a.st = 'ativo'; a.etapa = etapa }, () => 'Abriu uma vaga para você! – ' + c.nome)
    toast(M.P(ap.p).nome + ' foi convocado(a) (' + (c.renda ? 'menor renda per capita, depois ' : '') + 'menor distância).')
  }
  const abrirPerfil = pid => { mutate(d => d.audit.unshift({ ts: now(), quem: 'Admin', acao: 'Abriu o perfil de ' + M.P(pid).nome })); openModal(<Perfil pid={pid} cid={c.id} />) }
  return (
    <>
      <div className="row" style={{ marginBottom: 14 }}>
        <label className="f">Curso<select value={c.id} onChange={e => upd({ course: e.target.value })}>{S.courses.map(x => <option key={x.id} value={x.id}>{x.nome}</option>)}</select></label>
        <label className="f">Etapa<select value={ui.fil} onChange={e => upd({ fil: e.target.value })}><option value="all">Todas</option>{ETAPAS.map((e, i) => <option key={i} value={String(i)}>{e}</option>)}</select></label>
        <label className="f">Ordenar por<select value={sort} onChange={e => upd({ sort: e.target.value })}><option value="dist">Menor distância</option>{c.renda && <option value="renda">Menor renda per capita</option>}<option value="etapa">Etapa</option></select></label>
        <button className="btn sm gh" style={{ alignSelf: 'end' }} onClick={() => { upd({ msgF: { cur: c.id, et: 'all', st: 'all', q: '' }, dest: [...new Set(S.apps.filter(a => a.c === c.id).map(a => a.p))] }); setView('amsg') }}>Enviar mensagem a este curso</button>
      </div>
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}><span><b>{c.nome}</b> · {c.end} · vagas preenchidas {M.vagasOcup(c)}/{c.vagas} · {esp} na lista de espera</span>{esp > 0 && <button className="btn sm or" onClick={proximo}>Chamar próximo da lista de espera</button>}</div>
        {temDesist && esp > 0 && <p className="mut" style={{ margin: '6px 0 0', fontSize: 14 }}>Há desistência nesta turma: chame o próximo para ocupar a vaga.</p>}
      </div>
      <div className="card scroll"><table className="stack"><Th cols={['Candidato', 'Distância', ...(c.renda ? ['Renda per capita'] : []), 'Docs', 'Etapa', 'Situação', 'Ações']} /><tbody>
        {rows.length ? rows.map(({ a, p, pc }) => { const [l, k] = APP_ST[a.st], ok = a.st === 'ativo' && a.etapa < 5, ida = idade(p.nasc); return (
          <tr key={a.id}>
            <td><button className="btn sm gh" style={{ border: 0, padding: 0, textAlign: 'left' }} onClick={() => abrirPerfil(p.id)}>{p.nome}</button><div className="mut" style={{ fontSize: 13 }}>{ida != null ? ida + ' anos · ' : ''}{p.end}</div></td>
            <td style={{ minWidth: 170 }}><Dist p={p} c={c} /></td>
            {c.renda && <td className="n">{brl(pc)}</td>}
            <td className="n">{c.docs.filter(x => p.docs[x.k]).length}/{c.docs.length}</td>
            <td>{ETAPAS[a.etapa]}{a.etapa === 1 ? (a.interesse ? ' ✓' : ' · sem resposta') : ''}{a.etapa === 2 ? (a.termo ? ' · termo ✓' : ' · termo pendente') : ''}</td>
            <td><Tag k={k}>{l}</Tag></td>
            <td><div className="row">
              {ok && a.etapa < 4 && <>
                <button className="btn sm" onClick={() => { act(a.id, x => x.etapa++, x => `Você passou para ${ETAPAS[x.etapa]} – ${c.nome}`); toast(`${p.nome} avançou para ${ETAPAS[a.etapa + 1]}. E-mail enviado.`) }}>Avançar</button>
                <button className="btn sm gh" onClick={() => act(a.id, x => (x.st = 'espera'), () => 'Você está na lista de espera – ' + c.nome)}>Espera</button>
                <button className="btn sm gh" onClick={() => act(a.id, x => (x.st = 'nao_sel'), () => 'Resultado do processo seletivo – ' + c.nome)}>Não selec.</button></>}
              {a.st === 'ativo' && a.etapa >= 3 && a.etapa < 5 && <button className="btn sm bad" onClick={() => { act(a.id, x => (x.st = 'desistente'), () => 'Confirmação de desligamento – ' + c.nome); toast('Desistência registrada. Você pode chamar o próximo da lista de espera.') }}>Desistência</button>}
            </div></td>
          </tr>) }) : <tr><td colSpan={7}>Nenhum candidato nesta etapa.</td></tr>}
      </tbody></table></div>
    </>
  )
}

function Perfil({ pid, cid }) {
  const { M, mutate, toast } = useStore()
  const p = M.P(pid), c = M.C(cid), ida = idade(p.nasc)
  const val = (k, st) => { mutate(d => { d.people.find(x => x.id === pid).docs[k].st = st }); toast('Documento ' + st) }
  return (
    <>
      <h2>{p.nome}</h2>
      <dl className="kv">
        <dt>Chamado(a) de</dt><dd>{p.apelido || p.nome.split(' ')[0]}</dd><dt>Idade</dt><dd>{ida != null ? ida + ' anos' : '—'}</dd>
        <dt>CPF</dt><dd>{p.cpf ? p.cpf.slice(0, 4) + '***.***-' + p.cpf.slice(-2) : 'não informado'}</dd>
        <dt>Endereço</dt><dd>{p.end}</dd><dt>Distância</dt><dd>{km(p, c).toFixed(1).replace('.', ',')} km até {c.local}</dd>
        <dt>Escolaridade</dt><dd>{p.esc || '—'}</dd><dt>Contato</dt><dd>{p.email || '—'} · {p.tel || '—'}</dd>
      </dl>
      <h3 style={{ marginTop: 16 }}>Documentos pedidos por {c.nome}</h3>
      {c.docs.map(d => { const x = p.docs[d.k]; return (
        <div key={d.k} className="doc"><span>{M.dn(d.k)}<br /><span className="mut" style={{ fontSize: 13 }}>{reqStr(d)}</span></span>
          {x ? <span className="row"><StTag d={x} />{x.st !== 'validado' && <><button className="btn sm" onClick={() => val(d.k, 'validado')}>Validar</button><button className="btn sm gh" onClick={() => val(d.k, 'recusado')}>Recusar</button></>}</span> : <Tag k={d.obrig ? 'bad' : ''}>não enviado</Tag>}
        </div>) })}
      {c.renda ? <>
        <h3 style={{ marginTop: 16 }}>Família ({p.familia.length + 1} pessoas · per capita {brl(perCap(p))})</h3>
        <table className="stack"><Th cols={['Nome', 'Parentesco', 'Renda', 'Docs obrigatórios']} /><tbody>
          <tr><td>{p.nome}</td><td>Candidato(a)</td><td className="n">{brl(p.renda)}</td><td className="n">—</td></tr>
          {p.familia.map(m => { const ob = c.docsFam.filter(d => d.obrig); return <tr key={m.id}><td>{m.nome}</td><td>{m.par}</td><td className="n">{brl(m.renda)}</td><td className="n">{ob.filter(d => m.docs[d.k]).length}/{ob.length}</td></tr> })}
        </tbody></table></> : <p className="mut">Este curso não exige renda familiar, por isso os dados da família não são exibidos.</p>}
      <p className="hint">Este acesso foi registrado no log de auditoria (LGPD).</p>
    </>
  )
}

/* ================= instrutores ================= */
export function Instrutores() {
  const { S, M, mutate, openModal, toast } = useStore()
  const gerar = i => { const pw = genPw(); mutate(d => { const x = d.instr.find(y => y.id === i.id); x.senha = pw; x.trocar = true; d.audit.unshift({ ts: now(), quem: 'Admin', acao: 'Gerou nova senha para ' + i.nome }) }); openModal(<ShowPw i={i} pw={pw} />) }
  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14 }}><span className="mut">{S.instr.length} instrutores</span><button className="btn or" onClick={() => openModal(<InstrForm />)}>+ Novo instrutor</button></div>
      <div className="card scroll"><table className="stack"><Th cols={['Instrutor', 'Telefone', 'Turmas', 'Acesso', 'Ações']} /><tbody>
        {S.instr.map(i => (
          <tr key={i.id}>
            <td><b>{i.nome}</b><div className="mut" style={{ fontSize: 13 }}>{i.email}</div></td><td style={{ whiteSpace: 'nowrap' }}>{i.tel}</td>
            <td>{i.cursos.map(c => M.C(c)?.nome).filter(Boolean).join(', ') || '—'}</td>
            <td>{!i.ativo ? <Tag k="bad">Desativado</Tag> : i.trocar ? <Tag k="warn">Aguardando 1º acesso</Tag> : <Tag k="ok">Ativo</Tag>}</td>
            <td><div className="row">
              <button className="btn sm gh" onClick={() => openModal(<InstrForm id={i.id} />)}>Editar</button>
              <button className="btn sm" onClick={() => gerar(i)}>Gerar nova senha</button>
              <button className={'btn sm ' + (i.ativo ? 'bad' : 'gh')} onClick={() => { mutate(d => { const x = d.instr.find(y => y.id === i.id); x.ativo = !x.ativo }); toast(i.ativo ? 'Acesso de ' + i.nome + ' desativado' : 'Acesso reativado') }}>{i.ativo ? 'Desativar' : 'Reativar'}</button>
            </div></td>
          </tr>))}
      </tbody></table></div>
      <p className="hint">A senha gerada aparece uma única vez. No primeiro acesso o instrutor cria uma senha própria. Na versão definitiva, só o resumo criptográfico (hash) da senha é guardado.</p>
    </>
  )
}

function InstrForm({ id }) {
  const { S, M, mutate, openModal, closeModal, toast } = useStore()
  const i = id ? S.instr.find(x => x.id === id) : { nome: '', email: '', tel: '', cursos: [] }
  return (
    <>
      <h2>{id ? 'Editar instrutor' : 'Novo instrutor'}</h2>
      <form onSubmit={e => {
        e.preventDefault()
        const f = fdata(e), cursos = new FormData(e.currentTarget).getAll('cur')
        if (M.emailUsado(f.email, id)) { toast('Este e-mail já está em uso'); return }
        if (id) { mutate(d => Object.assign(d.instr.find(x => x.id === id), { nome: f.nome, email: f.email.trim(), tel: f.tel, cursos })); closeModal(); toast('Instrutor atualizado'); return }
        const pw = genPw(), novo = { id: 'i' + uid(), nome: f.nome, email: f.email.trim(), tel: f.tel, cursos, ativo: true, senha: pw, trocar: true, criado: today() }
        mutate(d => { d.instr.push(novo); if (f.envia) addMail(d, novo.nome, 'Seu acesso ao portal do Instituto Ramacrisna') })
        openModal(<ShowPw i={novo} pw={pw} enviou={!!f.envia} />)
      }}>
        <div className="fg">
          <label className="f">Nome completo<input name="nome" required defaultValue={i.nome} /></label>
          <label className="f">E-mail (login)<input name="email" type="email" required defaultValue={i.email} /></label>
          <label className="f">Telefone<input name="tel" defaultValue={i.tel} /></label>
        </div>
        <h3 style={{ marginTop: 16 }}>Turmas que ministra</h3>
        <div style={{ display: 'grid', gap: 6 }}>{S.courses.map(c => <label key={c.id} className="row"><input type="checkbox" className="chk" name="cur" value={c.id} defaultChecked={i.cursos.includes(c.id)} /> {c.nome} <span className="mut" style={{ fontSize: 13 }}>{c.local}</span></label>)}</div>
        {!id && <label className="row" style={{ marginTop: 14 }}><input type="checkbox" className="chk" name="envia" defaultChecked /> Enviar e-mail ao instrutor com o endereço do portal e o login (a senha é entregue por você)</label>}
        <div className="row" style={{ marginTop: 16 }}><button className="btn or">{id ? 'Salvar' : 'Cadastrar e gerar senha'}</button></div>
      </form>
    </>
  )
}

function ShowPw({ i, pw, enviou }) {
  const { toast } = useStore()
  return (
    <>
      <h2>Senha de acesso gerada</h2>
      <p>Instrutor(a): <b>{i.nome}</b> · login <b>{i.email}</b></p>
      <div className="pwbox">{pw}</div>
      <div className="row" style={{ marginTop: 12 }}><button className="btn" onClick={() => navigator.clipboard?.writeText(pw).then(() => toast('Senha copiada'), () => toast('Não foi possível copiar: anote a senha'))}>Copiar senha</button></div>
      <p>Entregue a senha ao instrutor por um canal seguro (pessoalmente ou por telefone). <b>Ela não será exibida novamente.</b> No primeiro acesso, ele precisará criar uma senha própria.</p>
      {enviou && <p className="mut">Também enviamos um e-mail para {i.email} com o endereço do portal e o login.</p>}
    </>
  )
}

/* ================= mensagens ================= */
function EmailPreview({ nome, ass, corpo }) {
  return (
    <div className="mail"><div className="mh">Instituto Ramacrisna</div>
      <div className="mb"><div className="mut" style={{ fontSize: 13 }}>Assunto: {ass || '(sem assunto)'}</div><p>Olá, {nome.split(' ')[0]},</p>
        {plain(corpo, 5) || /<img/i.test(corpo) ? <Rich html={corpo} /> : <p className="mut">(mensagem vazia)</p>}
        <p><span className="btn sm" style={{ pointerEvents: 'none' }}>Ver no portal</span></p></div>
      <div className="mf">Você recebeu este e-mail porque tem inscrição em um curso do Instituto Ramacrisna. Dúvidas sobre seus dados: dpo@exemplo.org.br.</div>
    </div>
  )
}

export function AMsg() {
  const { S, M, ui, upd, mutate, toast, openModal } = useStore()
  const f = ui.msgF, dest = new Set(ui.dest), [mail, setMail] = useState(true), ed = useRef()
  const setF = k => e => upd(u => ({ msgF: { ...u.msgF, [k]: e.target.value } }))
  const q = f.q.trim().toLowerCase(), m = new Map()
  S.apps.filter(a => (f.cur === 'all' || a.c === f.cur) && (f.et === 'all' || String(a.etapa) === f.et) && (f.st === 'all' || a.st === f.st)).forEach(a => { if (!m.has(a.p)) m.set(a.p, []); m.get(a.p).push(a) })
  const recips = [...m.entries()].map(([p, as]) => ({ p: M.P(p), as })).filter(r => r.p && (!q || r.p.nome.toLowerCase().includes(q))).sort((x, y) => x.p.nome.localeCompare(y.p.nome))
  const filtroTxt = [f.cur === 'all' ? 'Todos os cursos' : M.C(f.cur)?.nome, f.et === 'all' ? '' : ETAPAS[f.et], f.st === 'all' ? '' : APP_ST[f.st][0]].filter(Boolean).join(' · ')
  const toggle = id => { const s = new Set(ui.dest); s.has(id) ? s.delete(id) : s.add(id); upd({ dest: [...s] }) }
  const send = () => {
    const ass = ui.draft.ass.trim(), corpo = clean(ed.current.innerHTML)
    if (!ass) { toast('Escreva o assunto'); return }
    if (!plain(corpo, 5) && !/<img/i.test(corpo)) { toast('Escreva a mensagem'); return }
    if (!dest.size) { toast('Selecione quem vai receber'); return }
    const ids = [...dest]
    mutate(d => { d.msgs.unshift({ id: 'm' + uid(), ts: now(), ass, corpo, dest: ids, filtro: filtroTxt, lidas: {} }); if (mail) addMail(d, ids.length + ' candidato(s)', '[Mensagem] ' + ass) })
    ed.current.innerHTML = ''; upd({ draft: { ass: '', corpo: '' }, dest: [] })
    toast(`Mensagem publicada para ${ids.length} pessoa(s)${mail ? ' e enviada por e-mail' : ''}.`)
  }
  return (
    <>
      <div className="side">
        <div className="card">
          <h3>Nova mensagem</h3>
          <label className="f">Assunto<input value={ui.draft.ass} onChange={e => upd(u => ({ draft: { ...u.draft, ass: e.target.value } }))} placeholder="Ex.: Mudança de data da entrevista" /></label>
          <div style={{ marginTop: 12 }}><span style={{ fontWeight: 700, fontSize: 14 }}>Mensagem</span>
            <RichEditor initial={ui.draft.corpo} edRef={ed} onChange={h => upd(u => ({ draft: { ...u.draft, corpo: h } }))} ph="Escreva o aviso. Você pode usar negrito, listas, links e imagens." /></div>
          <label className="row" style={{ marginTop: 12 }}><input type="checkbox" className="chk" checked={mail} onChange={e => setMail(e.target.checked)} /> Também enviar por e-mail (a mensagem vai no corpo do e-mail automático)</label>
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn or" onClick={send}>Enviar para {dest.size} pessoa(s)</button>
            <button className="btn gh" onClick={() => { const first = M.P([...dest][0]); openModal(<><h2>Prévia do e-mail</h2><p className="mut">Cada pessoa recebe com o próprio nome{dest.size > 1 ? ` (${dest.size} pessoas)` : ''}.</p><EmailPreview nome={first ? first.apelido || first.nome : 'Candidato'} ass={ui.draft.ass} corpo={ed.current.innerHTML} /></>) }}>Prévia do e-mail</button>
          </div>
        </div>
        <aside className="card">
          <h3>Quem recebe</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            <label className="f">Curso / turma<select value={f.cur} onChange={setF('cur')}><option value="all">Todos os cursos</option>{S.courses.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
            <label className="f">Etapa<select value={f.et} onChange={setF('et')}><option value="all">Todas</option>{ETAPAS.map((e, i) => <option key={i} value={String(i)}>{e}</option>)}</select></label>
            <label className="f">Situação<select value={f.st} onChange={setF('st')}><option value="all">Todas</option>{Object.entries(APP_ST).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select></label>
            <label className="f">Buscar pelo nome<input value={f.q} onChange={setF('q')} placeholder="Digite um nome" /></label>
            <div className="row"><button className="btn sm" onClick={() => upd({ dest: [...new Set([...ui.dest, ...recips.map(r => r.p.id)])] })}>Selecionar todos do filtro</button><button className="btn sm gh" onClick={() => upd({ dest: [] })}>Limpar</button></div>
            <div className="recip">
              {recips.length ? recips.map(({ p, as }) => (
                <label key={p.id}><input type="checkbox" className="chk" checked={dest.has(p.id)} onChange={() => toggle(p.id)} />
                  <span><b>{p.nome}</b><br /><span className="mut" style={{ fontSize: 13 }}>{as.map(a => M.C(a.c)?.nome + ' · ' + ETAPAS[a.etapa] + (a.st !== 'ativo' ? ' · ' + APP_ST[a.st][0].toLowerCase() : '')).join(' | ')}</span></span></label>
              )) : <p className="mut">Ninguém corresponde aos filtros.</p>}
            </div>
          </div>
        </aside>
      </div>
      <div className="card" style={{ marginTop: 18 }}>
        <h3>Mensagens enviadas</h3>
        <table className="stack"><Th cols={['Quando', 'Assunto', 'Destinatários', 'Lida por', '']} /><tbody>
          {S.msgs.map(m => (
            <tr key={m.id}><td style={{ whiteSpace: 'nowrap' }}>{fts(m.ts)}</td><td><b>{m.ass}</b><div className="mut" style={{ fontSize: 13 }}>{m.filtro}</div></td>
              <td className="n">{m.dest.length}</td><td className="n">{Object.keys(m.lidas).length}/{m.dest.length}</td>
              <td><button className="btn sm gh" onClick={() => openModal(<VerMsg id={m.id} />)}>Ver</button></td></tr>))}
        </tbody></table>
      </div>
    </>
  )
}

function VerMsg({ id }) {
  const { S, M } = useStore()
  const m = S.msgs.find(x => x.id === id)
  return <><h2>{m.ass}</h2><p className="mut">{fts(m.ts)} · {m.filtro}</p><Rich html={m.corpo} />
    <h3 style={{ marginTop: 16 }}>Destinatários</h3>{m.dest.map(p => <div key={p} className="doc"><span>{M.P(p)?.nome || 'Conta removida'}</span><Tag k={m.lidas[p] ? 'ok' : ''}>{m.lidas[p] ? 'lida' : 'não lida'}</Tag></div>)}</>
}

/* ================= vagas de emprego ================= */
export function AVagas() {
  const { S, mutate, toast, openModal } = useStore()
  const [st, setSt] = useState('all'), [q, setQ] = useState('')
  const ab = S.vagas.filter(v => vStatus(v) === 'aberta').length, qq = q.trim().toLowerCase()
  const rows = S.vagas.filter(v => st === 'all' || vStatus(v) === st).filter(v => !qq || (v.cargo + ' ' + v.empresa + ' ' + v.cidade).toLowerCase().includes(qq)).sort((a, b) => b.abre.localeCompare(a.abre))
  const tog = v => mutate(d => {
    const x = d.vagas.find(y => y.id === v.id)
    if (vStatus(x) === 'aberta') { x.status = 'encerrada'; x.encerradaEm = today() } else { x.status = 'aberta'; if (x.limite && x.limite < today()) x.limite = ''; x.encerradaEm = '' }
  })
  return (
    <>
      <div className="stats">
        <div className="card"><div className="stat">{ab}</div><div className="mut">recebendo currículos</div></div>
        <div className="card"><div className="stat">{S.vagas.length - ab}</div><div className="mut">encerradas</div></div>
        <div className="card"><div className="stat">{S.vagas.length}</div><div className="mut">divulgadas no total</div></div>
      </div>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14, alignItems: 'end' }}>
        <div className="row" style={{ alignItems: 'end' }}>
          <label className="f">Situação<select value={st} onChange={e => setSt(e.target.value)}><option value="all">Todas</option><option value="aberta">Recebendo currículos</option><option value="encerrada">Encerradas</option></select></label>
          <label className="f">Buscar<input value={q} onChange={e => setQ(e.target.value)} placeholder="Cargo, empresa ou cidade" /></label>
        </div>
        <button className="btn or" onClick={() => openModal(<VagaForm />, true)}>+ Divulgar vaga</button>
      </div>
      <div className="card scroll"><h3>Histórico de vagas divulgadas</h3>
        <table className="stack"><Th cols={['Publicada', 'Cargo', 'Cidade', 'Regime', 'Salário', 'Prazo', 'Situação', 'Ações']} /><tbody>
          {rows.length ? rows.map(v => { const s = vStatus(v); return (
            <tr key={v.id}><td style={{ whiteSpace: 'nowrap' }}>{fd(v.abre)}</td><td><b>{v.cargo}</b><div className="mut" style={{ fontSize: 13 }}>{v.empresa}</div></td><td>{v.cidade}</td><td>{v.regime}</td><td>{salStr(v)}</td>
              <td style={{ whiteSpace: 'nowrap' }}>{v.limite ? fd(v.limite) : '—'}</td><td>{s === 'aberta' ? <Tag k="or">Recebendo</Tag> : <Tag>Encerrada</Tag>}</td>
              <td><div className="row"><button className="btn sm gh" onClick={() => openModal(<VagaForm id={v.id} />, true)}>Editar</button>
                <button className={'btn sm ' + (s === 'aberta' ? 'bad' : '')} onClick={() => { tog(v); toast(s === 'aberta' ? 'Vaga encerrada. Ela continua no histórico.' : 'Vaga reaberta no mural') }}>{s === 'aberta' ? 'Encerrar' : 'Reabrir'}</button></div></td></tr>) })
            : <tr><td colSpan={8}>Nenhuma vaga.</td></tr>}
        </tbody></table></div>
    </>
  )
}

const Sel = ({ name, opts, def, first }) => <select name={name} defaultValue={def}>{first && <option value="">{first}</option>}{opts.map(o => <option key={o}>{o}</option>)}</select>

function VagaForm({ id }) {
  const { S, mutate, closeModal, toast } = useStore()
  const v = id ? S.vagas.find(x => x.id === id) : { cargo: '', area: '', empresa: '', cidade: '', sal: '', salTxt: '', regime: 'CLT', idMin: '', idMax: '', esc: '', abre: today(), limite: '', email: '', tel: '', como: '', desc: '', status: 'aberta' }
  const ed = useRef()
  const submit = e => {
    e.preventDefault()
    const f = fdata(e), o = {}
    ;['cargo', 'area', 'empresa', 'cidade', 'salTxt', 'regime', 'esc', 'abre', 'limite', 'email', 'tel', 'como', 'status'].forEach(k => (o[k] = (f[k] || '').trim()))
    o.sal = f.sal ? +f.sal : null; o.idMin = f.idMin ? +f.idMin : null; o.idMax = f.idMax ? +f.idMax : null; o.desc = clean(ed.current.innerHTML)
    if (o.idMin && o.idMax && o.idMin > o.idMax) { toast('A idade mínima é maior que a máxima'); return }
    if (o.limite && o.limite < o.abre) { toast('O prazo é anterior à abertura'); return }
    if (o.status === 'encerrada' && v.status !== 'encerrada') o.encerradaEm = today()
    mutate(d => { if (id) Object.assign(d.vagas.find(x => x.id === id), o); else d.vagas.push({ id: 'v' + uid(), ...o }) })
    closeModal(); toast(id ? 'Vaga atualizada' : 'Vaga publicada no mural dos alunos')
  }
  return (
    <>
      <h2>{id ? 'Editar vaga' : 'Divulgar vaga'}</h2>
      <form onSubmit={submit}>
        <div className="fg">
          <label className="f">Cargo / função<input name="cargo" required defaultValue={v.cargo} /></label>
          <label className="f">Área<Sel name="area" opts={AREAS} def={v.area} first="Selecione" /></label>
          <label className="f">Empresa<input name="empresa" required defaultValue={v.empresa} /></label>
          <label className="f">Cidade / região<input name="cidade" required list="lCid2" defaultValue={v.cidade} /></label>
          <label className="f">Salário (R$)<input name="sal" type="number" min="0" step="0.01" defaultValue={v.sal ?? ''} /><span className="hint">Deixe em branco se for a combinar</span></label>
          <label className="f">Complemento do salário<input name="salTxt" placeholder="Ex.: + benefícios, comissão" defaultValue={v.salTxt} /></label>
          <label className="f">Regime de contratação<Sel name="regime" opts={REGIMES} def={v.regime} /></label>
          <label className="f">Escolaridade<Sel name="esc" opts={[...ESCOLAS, 'Cursando ensino médio', 'Cursando técnico ou superior']} def={v.esc} first="Não exigida" /></label>
          <label className="f">Idade mínima<input name="idMin" type="number" min="14" max="99" defaultValue={v.idMin ?? ''} /></label>
          <label className="f">Idade máxima<input name="idMax" type="number" min="14" max="99" defaultValue={v.idMax ?? ''} /></label>
          <label className="f">Data de abertura<input name="abre" type="date" required defaultValue={v.abre} /></label>
          <label className="f">Recebe currículos até<input name="limite" type="date" defaultValue={v.limite} /><span className="hint">Opcional: depois dessa data a vaga se encerra sozinha</span></label>
          <label className="f">E-mail para currículo<input name="email" type="email" required defaultValue={v.email} /></label>
          <label className="f">Telefone<input name="tel" defaultValue={v.tel} /></label>
          <label className="f">Situação<select name="status" defaultValue={v.status}><option value="aberta">Recebendo currículos</option><option value="encerrada">Encerrada</option></select></label>
        </div>
        <datalist id="lCid2">{Object.keys(CIDADES).map(c => <option key={c} value={c} />)}</datalist>
        <label className="f" style={{ marginTop: 14 }}>Como se candidatar<input name="como" required placeholder="Ex.: Envie o currículo por e-mail com o assunto da vaga" defaultValue={v.como} /></label>
        <h3 style={{ marginTop: 16 }}>Descrição da vaga</h3>
        <RichEditor initial={v.desc} edRef={ed} ph="Atividades, horário, benefícios…" />
        <div className="row" style={{ marginTop: 16 }}><button className="btn or">{id ? 'Salvar' : 'Publicar no mural'}</button></div>
      </form>
    </>
  )
}

/* ================= registros ================= */
export function Registros() {
  const { S } = useStore()
  return (
    <div className="side">
      <div className="card"><h3>E-mails enviados</h3>
        <p className="hint">Ambiente de teste: os e-mails são registrados aqui, mas não são enviados de verdade.</p>
        <table className="stack"><Th cols={['Quando', 'Para', 'Assunto']} /><tbody>{S.mail.slice(0, 100).map((m, i) => <tr key={i}><td style={{ whiteSpace: 'nowrap' }}>{fts(m.ts)}</td><td>{m.to}</td><td>{m.ass}</td></tr>)}</tbody></table></div>
      <aside className="card"><h3>Acessos a dados pessoais</h3>
        {S.audit.length ? S.audit.slice(0, 20).map((a, i) => <div key={i} className="doc"><span>{a.acao}</span><span className="mut" style={{ fontSize: 13 }}>{fts(a.ts)}</span></div>) : <p className="mut">Nenhum acesso registrado ainda. Abra um perfil em Candidatos.</p>}
      </aside>
    </div>
  )
}
