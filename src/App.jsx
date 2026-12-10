import { useEffect } from 'react'
import { useStore } from './store.jsx'
import { ModalHost, Toast } from './components/ui.jsx'
import { seed } from './lib/seed.js'
import { Login, Signup, Forgot, Reset } from './views/Auth.jsx'
import * as Cand from './views/Candidato.jsx'
import * as Adm from './views/Admin.jsx'
import * as Prof from './views/Professor.jsx'

const HERO = {
  cursos: ['Nossos Cursos', 'Cursos de qualificação profissional para jovens e adultos da Região Metropolitana de Belo Horizonte. Veja as vagas abertas e inscreva-se.'],
  inscricoes: ['Minhas inscrições', 'Acompanhe cada etapa do processo seletivo e o que falta fazer.'],
  cmsg: ['Mensagens', 'Avisos do instituto para você. Cada mensagem também chega no seu e-mail.'],
  vagas: ['Vagas de emprego', 'Oportunidades divulgadas pelo instituto. A candidatura é feita direto com a empresa, pelos contatos de cada vaga.'],
  cadastro: ['Meu cadastro', 'Seus dados pessoais e endereço. O endereço é usado para calcular a distância até o local do curso.'],
  documentos: ['Documentos', 'Cada curso pede seus próprios documentos. Aqui aparece o que os cursos em que você se inscreveu pedem, e quando.'],
  familia: ['Minha família', 'Um ou mais cursos em que você se inscreveu pedem a renda familiar. Informe quem mora com você.'],
  privacidade: ['Seus dados e privacidade', 'Como o instituto usa seus dados, e seus direitos pela LGPD.'],
  acursos: ['Gestão de cursos', 'Cadastre cursos com descrição, imagens e anexos, defina os documentos pedidos e se o curso exige renda familiar.'],
  candidatos: ['Candidatos', 'Analise perfis, distância até o curso e renda per capita, e avance cada candidato pelas etapas.'],
  ainstr: ['Instrutores', 'Cadastre instrutores, escolha as turmas de cada um e gere a senha de acesso.'],
  amsg: ['Mensagens', 'Escreva um aviso, escolha quem recebe com filtros e envie. A mensagem aparece na área do candidato e chega por e-mail.'],
  avagas: ['Vagas de emprego', 'Divulgue vagas no mural dos alunos e consulte o histórico de tudo o que já foi publicado.'],
  registros: ['Registros', 'E-mails enviados automaticamente e registro de acessos a dados pessoais.'],
  turma: ['Lista de presença', 'Registre a frequência dos alunos em cada aula.'],
  avaliacoes: ['Avaliações', 'Crie avaliações, dê notas e anexe os comprovantes.'],
  encerrar: ['Encerramento da turma', 'Gere certificados e históricos escolares.'],
  login: ['Portal de inscrições', 'Entre com seu e-mail e senha para se inscrever nos cursos e acompanhar suas inscrições.'],
  signup: ['Criar minha conta', 'Leva poucos minutos. Com a conta você se inscreve nos cursos, envia documentos e recebe os avisos do instituto.'],
  forgot: ['Recuperar senha', 'Informe o e-mail da sua conta. Enviaremos um link para você criar uma nova senha.'],
  reset: ['Nova senha', 'Crie uma nova senha para entrar no portal.'],
}

const VIEWS = {
  cursos: Cand.Cursos, inscricoes: Cand.Inscricoes, cmsg: Cand.CMsg, vagas: Cand.Vagas, cadastro: Cand.Cadastro, documentos: Cand.Documentos, familia: Cand.Familia, privacidade: Cand.Privacidade,
  acursos: Adm.ACursos, candidatos: Adm.Candidatos, ainstr: Adm.Instrutores, amsg: Adm.AMsg, avagas: Adm.AVagas, registros: Adm.Registros,
  turma: Prof.Chamada, avaliacoes: Prof.Avaliacoes, encerrar: Prof.Encerrar,
  login: Login, signup: Signup, forgot: Forgot, reset: Reset,
}

function tabsFor(tipo, M, me) {
  if (tipo === 'candidato') {
    const u = M.unread(me.id)
    const t = [['cursos', 'Cursos'], ['inscricoes', 'Minhas inscrições'], ['cmsg', 'Mensagens', u], ['vagas', 'Vagas de emprego'], ['cadastro', 'Meu cadastro'], ['documentos', 'Documentos']]
    if (M.needsFam(me.id)) t.push(['familia', 'Minha família'])
    t.push(['privacidade', 'Privacidade'])
    return t
  }
  if (tipo === 'admin') return [['acursos', 'Cursos'], ['candidatos', 'Candidatos'], ['ainstr', 'Instrutores'], ['amsg', 'Mensagens'], ['avagas', 'Vagas de emprego'], ['registros', 'Registros']]
  return [['turma', 'Chamada'], ['avaliacoes', 'Avaliações'], ['encerrar', 'Encerrar turma']]
}

function Logo() {
  return (
    <span className="logo" aria-label="Instituto Ramacrisna">
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="none" stroke="#fff" strokeWidth="2.5" /><path d="M11 27c5-12 13-14 18-9M14 13c6 0 10 4 10 10" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><circle cx="27" cy="11" r="3" fill="#ff5a36" /></svg>
      <span><small>instituto</small><b>ramacrisna</b></span>
    </span>
  )
}

function SyncStatus() {
  const { sync } = useStore()
  const t = { loading: 'Carregando…', saving: 'Salvando…', ok: 'Salvo no servidor' + (sync.at ? ' às ' + sync.at.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''), error: 'Não foi possível salvar no servidor' }[sync.st]
  return <span className={'sync ' + (sync.st === 'error' ? 'err' : '')} title={sync.msg || ''}>{t}</span>
}

function Restaurar() {
  const { replaceAll, closeModal, setSess, toast } = useStore()
  return (
    <>
      <h2>Restaurar dados de exemplo?</h2>
      <p>Isto apaga <b>tudo</b> o que foi cadastrado no ambiente de teste (contas, inscrições, mensagens, vagas) e volta aos dados fictícios iniciais, para todas as pessoas que estão testando.</p>
      <button className="btn bad" onClick={() => { replaceAll(seed()); setSess(null); closeModal(); toast('Dados de exemplo restaurados') }}>Sim, restaurar</button>
    </>
  )
}

export default function App() {
  const { S, M, sess, setSess, me, prof, view, setView, pub, openModal, closeModal, toast } = useStore()
  useEffect(() => { window.scrollTo({ top: 0 }) }, [view, pub])
  if (!S) return <div className="loading">Carregando o portal…</div>

  const logged = !!sess && (sess.tipo === 'admin' || me || prof)
  const tabs = logged ? tabsFor(sess.tipo, M, me) : []
  const v = logged ? (tabs.some(t => t[0] === view) ? view : tabs[0][0]) : pub
  const View = VIEWS[v]
  const who = !logged ? '' : sess.tipo === 'admin' ? 'Coordenação' : sess.tipo === 'professor' ? prof.nome : 'Olá, ' + (me.apelido || me.nome.split(' ')[0])

  return (
    <>
      <header><div className="wrap">
        <Logo />
        {logged && <div className="hr"><span className="who">{who}</span><button className="btn sm" id="logout" onClick={() => { setSess(null); closeModal(); toast('Você saiu da sua conta') }}>Sair</button></div>}
      </div></header>
      {logged && <div className="sub"><div className="wrap">{tabs.map(([k, l, n]) => <button key={k} aria-current={k === v ? 'page' : undefined} onClick={() => setView(k)}>{l}{n ? <span className="bdg">{n}</span> : null}</button>)}</div></div>}
      <div className="note">Ambiente de teste: os dados ficam numa API pública (MockAPI). Use apenas dados fictícios — nada de documentos ou dados pessoais reais.</div>
      <section className="hero band"><div className="wrap"><h1>{HERO[v][0]}</h1><p>{HERO[v][1]}</p></div></section>
      <main className="band"><div className="wrap"><View key={v} /></div></main>
      <footer className="band"><div className="wrap row" style={{ justifyContent: 'space-between' }}>
        <span>Instituto Ramacrisna · GerCursos (versão de teste) · <SyncStatus /></span>
        {sess?.tipo === 'admin' && <button className="btn sm gh" style={{ color: '#fff', borderColor: '#fff' }} onClick={() => openModal(<Restaurar />)}>Restaurar dados de exemplo</button>}
      </div></footer>
      <ModalHost />
      <Toast />
    </>
  )
}
