import { useState } from 'react'
import { useStore } from '../store.jsx'
import { CIDADES, cepCidade, endStr, geo, idade, idadeTxt, now, pwOk, today, uid, addMail } from '../lib/util.js'

const fdata = e => Object.fromEntries(new FormData(e.currentTarget))

export function checkPw(f, toast) {
  if (!pwOk(f.senha)) { toast('A senha precisa ter 8 caracteres ou mais, com letras e números'); return false }
  if (f.senha !== f.senha2) { toast('As senhas não conferem'); return false }
  return true
}

/* ---------- campos reutilizados no cadastro e em "Meu cadastro" ---------- */
export function PessoaFields({ p = {} }) {
  const [nasc, setNasc] = useState(p.nasc || '')
  return (
    <div className="fg">
      <label className="f">Nome completo<input name="nome" required autoComplete="name" defaultValue={p.nome} /></label>
      <label className="f">Como quer ser chamado(a)<input name="apelido" required placeholder="Ex.: Ana" defaultValue={p.apelido} /></label>
      <label className="f">Data de nascimento<input name="nasc" type="date" required max={today()} value={nasc} onChange={e => setNasc(e.target.value)} />
        <span className="hint">{nasc ? idadeTxt(nasc) : 'A idade é calculada automaticamente'}</span></label>
      <label className="f">Telefone / WhatsApp<input name="tel" type="tel" required autoComplete="tel" placeholder="(31) 99999-9999" defaultValue={p.tel} /></label>
      <label className="f">E-mail<input name="email" type="email" required autoComplete="email" defaultValue={p.email} /></label>
    </div>
  )
}

export function EndFields({ p = {} }) {
  const [cep, setCep] = useState(p.cep || '')
  const [cidade, setCidade] = useState(p.cidade || '')
  const [uf, setUf] = useState(p.uf || 'MG')
  const [msg, setMsg] = useState(p.cidade ? `${p.cidade}/${p.uf}` : 'Preenche a cidade automaticamente')
  const onCep = v => {
    const dg = v.replace(/\D/g, '').slice(0, 8)
    setCep(dg.length > 5 ? dg.slice(0, 5) + '-' + dg.slice(5) : dg)
    if (dg.length === 8) { const c = cepCidade(dg); if (c) { setCidade(c); setUf('MG'); setMsg('CEP encontrado: ' + c + '/MG') } else setMsg('CEP fora da região conhecida: preencha a cidade') }
    else setMsg('Digite os 8 números do CEP')
  }
  return (
    <>
      <div className="fg">
        <label className="f">CEP<input name="cep" required inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" value={cep} onChange={e => onCep(e.target.value)} /><span className="hint">{msg}</span></label>
        <label className="f" style={{ gridColumn: 'span 2' }}>Rua / avenida<input name="rua" required autoComplete="address-line1" defaultValue={p.rua} /></label>
        <label className="f">Número<input name="num" required defaultValue={p.num} /></label>
        <label className="f">Complemento<input name="comp" placeholder="Apto, bloco, lote…" defaultValue={p.comp} /></label>
        <label className="f">Bairro<input name="bairro" required defaultValue={p.bairro} /></label>
        <label className="f">Cidade<input name="cidade" required list="lCid" value={cidade} onChange={e => setCidade(e.target.value)} /></label>
        <label className="f">UF<input name="uf" required maxLength={2} value={uf} onChange={e => setUf(e.target.value)} /></label>
      </div>
      <datalist id="lCid">{Object.keys(CIDADES).map(c => <option key={c} value={c} />)}</datalist>
      <p className="hint">Com o endereço, o sistema calcula a distância da sua casa até o local de cada curso.</p>
    </>
  )
}

/* ---------- entrar ---------- */
export function Login() {
  const { S, setSess, setPub, toast, ui, openModal } = useStore()
  const submit = e => {
    e.preventDefault()
    const f = fdata(e), em = f.email.trim().toLowerCase(), pw = f.senha
    const ins = S.instr.find(i => i.email.toLowerCase() === em), p = S.people.find(x => (x.email || '').toLowerCase() === em)
    if (em === S.admin.email && pw === S.admin.senha) { setSess({ tipo: 'admin', id: 'admin' }); toast('Bem-vindo(a), coordenação') }
    else if (ins && ins.senha === pw) {
      if (!ins.ativo) { toast('Acesso desativado. Fale com a coordenação.'); return }
      setSess({ tipo: 'professor', id: ins.id }); toast('Bem-vindo(a), ' + ins.nome.split(' ')[0])
      if (ins.trocar) openModal(<TrocaSenha id={ins.id} />)
    } else if (p && p.senha === pw) { setSess({ tipo: 'candidato', id: p.id }); toast('Bem-vindo(a), ' + (p.apelido || p.nome.split(' ')[0]) + '!') }
    else toast('E-mail ou senha incorretos.')
  }
  return (
    <form className="card login" onSubmit={submit}>
      <h2>Entrar</h2>
      <div style={{ display: 'grid', gap: 12 }}>
        <label className="f">E-mail<input type="email" name="email" required defaultValue={ui.loginEmail} autoComplete="username" /></label>
        <label className="f">Senha<input type="password" name="senha" required autoComplete="current-password" /></label>
        <button className="btn or">Entrar</button>
        <button type="button" className="btn sm gh" style={{ justifySelf: 'start', border: 0, padding: 0 }} onClick={() => setPub('forgot')}>Esqueci minha senha</button>
        <hr style={{ border: 0, borderTop: '1px solid var(--line)', width: '100%' }} />
        <div className="row"><span className="mut" style={{ fontSize: 14 }}>Ainda não tem conta?</span><button type="button" className="btn sm" onClick={() => setPub('signup')}>Criar minha conta</button></div>
        <details className="hint"><summary>Acessos de exemplo (ambiente de teste)</summary>
          <p>Candidata: ana.exemplo@email.com / exemplo123<br />Admin: admin@ramacrisna.exemplo / admin123<br />Instrutor: roberto@ramacrisna.exemplo / Prof2026ab<br />Instrutora no 1º acesso: fernanda@ramacrisna.exemplo / Fl8kq2mPz7</p></details>
      </div>
    </form>
  )
}

/* ---------- criar conta ---------- */
export function Signup() {
  const { M, mutate, setSess, setPub, toast } = useStore()
  const submit = e => {
    e.preventDefault()
    const f = fdata(e), i = idade(f.nasc)
    if (i == null || i < 0) { toast('Confira a data de nascimento'); return }
    if (M.emailUsado(f.email)) { toast('Já existe uma conta com este e-mail. Use “Esqueci minha senha”.'); return }
    if (!checkPw(f, toast)) return
    const p = { id: 'p' + uid(), docs: {}, familia: [], renda: 0, esc: '', cpf: '' }
    ;['nome', 'apelido', 'nasc', 'tel', 'cep', 'rua', 'num', 'comp', 'bairro', 'cidade'].forEach(k => (p[k] = (f[k] || '').trim()))
    p.email = f.email.trim(); p.uf = f.uf.trim().toUpperCase(); p.end = endStr(p); Object.assign(p, geo(p.cidade, p.bairro))
    p.senha = f.senha; p.cons = { priv: true, email: !!f.cmail, ts: now() }
    mutate(d => { d.people.push(p); addMail(d, p.nome, 'Bem-vindo(a) ao portal do Instituto Ramacrisna') })
    setSess({ tipo: 'candidato', id: p.id }); setPub('login'); toast('Conta criada! Agora é só escolher um curso.')
  }
  return (
    <form className="card signup" onSubmit={submit}>
      <h2>Seus dados</h2><PessoaFields />
      <h3>Endereço</h3><EndFields />
      <h3>Senha de acesso</h3>
      <div className="fg">
        <label className="f">Senha<input name="senha" type="password" required autoComplete="new-password" /><span className="hint">Mínimo de 8 caracteres, com letras e números</span></label>
        <label className="f">Confirme a senha<input name="senha2" type="password" required autoComplete="new-password" /></label>
      </div>
      <label className="row" style={{ fontWeight: 700, marginTop: 16 }}><input type="checkbox" className="chk" name="priv" required /> Li e concordo com o Aviso de Privacidade (obrigatório)</label>
      <label className="row"><input type="checkbox" className="chk" name="cmail" /> Quero receber avisos sobre novos cursos e vagas por e-mail (opcional)</label>
      <div className="row" style={{ marginTop: 16 }}><button className="btn or">Criar minha conta</button><button type="button" className="btn gh" onClick={() => setPub('login')}>Já tenho conta</button></div>
    </form>
  )
}

/* ---------- recuperar senha ---------- */
const findAcc = (S, em) => { em = (em || '').toLowerCase(); return S.people.find(x => (x.email || '').toLowerCase() === em) || S.instr.find(x => x.email.toLowerCase() === em) }

export function Forgot() {
  const { S, mutate, setPub, ui, upd } = useStore()
  const [sent, setSent] = useState(false)
  if (sent) return (
    <div className="card login">
      <h2>Verifique seu e-mail</h2>
      <p>Se este e-mail estiver cadastrado, enviamos um link para criar uma nova senha. O link vale por 30 minutos.</p>
      <p className="hint">Por segurança, mostramos esta mesma mensagem mesmo quando o e-mail não está cadastrado.</p>
      {ui.resetFor && <button className="btn or" onClick={() => setPub('reset')}>Abrir o link recebido por e-mail (simulação)</button>}
      <div style={{ marginTop: 12 }}><button className="btn gh" onClick={() => setPub('login')}>Voltar para entrar</button></div>
    </div>
  )
  return (
    <form className="card login" onSubmit={e => {
      e.preventDefault()
      const em = fdata(e).email.trim(), acc = findAcc(S, em)
      upd({ resetFor: acc ? em : null })
      if (acc) mutate(d => addMail(d, acc.nome, 'Redefinição de senha (link válido por 30 minutos)'))
      setSent(true)
    }}>
      <h2>Esqueci minha senha</h2>
      <label className="f">E-mail da conta<input type="email" name="email" required autoComplete="email" /></label>
      <div className="row" style={{ marginTop: 14 }}><button className="btn or">Enviar link</button><button type="button" className="btn gh" onClick={() => setPub('login')}>Voltar</button></div>
    </form>
  )
}

export function Reset() {
  const { S, mutate, setPub, ui, upd, toast } = useStore()
  if (!ui.resetFor) return <div className="card login"><h2>Link inválido ou expirado</h2><button className="btn" onClick={() => setPub('forgot')}>Pedir um novo link</button></div>
  return (
    <form className="card login" onSubmit={e => {
      e.preventDefault()
      const f = fdata(e); if (!checkPw(f, toast)) return
      const em = ui.resetFor.toLowerCase()
      mutate(d => {
        const acc = d.people.find(x => (x.email || '').toLowerCase() === em) || d.instr.find(x => x.email.toLowerCase() === em)
        acc.senha = f.senha; acc.trocar = false; addMail(d, acc.nome, 'Sua senha foi alterada')
      })
      upd({ loginEmail: ui.resetFor, resetFor: null }); setPub('login'); toast('Senha alterada. Entre com a nova senha.')
    }}>
      <h2>Criar nova senha</h2><p className="mut">Conta: {ui.resetFor}</p>
      <div style={{ display: 'grid', gap: 12 }}>
        <label className="f">Nova senha<input type="password" name="senha" required autoComplete="new-password" /><span className="hint">Mínimo de 8 caracteres, com letras e números</span></label>
        <label className="f">Confirme a nova senha<input type="password" name="senha2" required autoComplete="new-password" /></label>
        <button className="btn or">Salvar nova senha</button>
      </div>
    </form>
  )
}

export function TrocaSenha({ id }) {
  const { mutate, closeModal, toast } = useStore()
  return (
    <>
      <h2>Crie sua senha</h2>
      <p>Este é seu primeiro acesso com a senha gerada pela coordenação. Para sua segurança, crie uma senha pessoal.</p>
      <form style={{ display: 'grid', gap: 12 }} onSubmit={e => {
        e.preventDefault(); const f = fdata(e); if (!checkPw(f, toast)) return
        mutate(d => { const i = d.instr.find(x => x.id === id); i.senha = f.senha; i.trocar = false })
        closeModal(); toast('Senha criada com sucesso')
      }}>
        <label className="f">Nova senha<input type="password" name="senha" required autoComplete="new-password" /><span className="hint">Mínimo de 8 caracteres, com letras e números</span></label>
        <label className="f">Confirme<input type="password" name="senha2" required autoComplete="new-password" /></label>
        <button className="btn or">Salvar senha</button>
      </form>
    </>
  )
}
