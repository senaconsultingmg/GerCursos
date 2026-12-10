// Dados de exemplo (fictícios) usados para iniciar o MockAPI
import { uid } from './util.js'
const fam=(arr,full)=>arr.map(([nome,par,renda])=>({id:uid(),nome,par,nasc:'',renda,docs:full?{idfam:{arq:'doc.pdf',st:'validado'},renda:{arq:'renda.pdf',st:'validado'}}:{}}));
const allDocs=n=>Object.fromEntries(['rg','cpf','end','esc','renda','hipo'].slice(0,n).map(k=>[k,{arq:k+'.pdf',st:'validado'}]));
const D=(k,etapa)=>etapa==='op'?{k,obrig:false,etapa:2}:{k,obrig:true,etapa};

export function seed(){return{
 cat:{rg:'RG',cpf:'CPF',end:'Comprovante de endereço',renda:'Comprovante de renda',hipo:'Comprovante de incapacidade financeira (CadÚnico / declaração)',esc:'Comprovante de escolaridade',foto:'Foto 3x4',idfam:'RG ou certidão de nascimento',decl:'Declaração de ausência de renda'},
 courses:[
  {id:'c1',nome:'Auxiliar Administrativo',local:'Unidade Betim',end:'Rua Exemplo, 100 – Centro, Betim/MG',lat:-19.952,lng:-44.158,vagas:25,ini:'2026-12-01',fim:'2027-01-15',pre:'2027-01-22',fin:'2027-01-29',inicio:'2027-02-08',ch:200,turno:'Manhã (8h às 12h)',
   desc:'<p>Formação para atuar em <b>escritórios, comércio e serviços</b>.</p><h3>O que você vai aprender</h3><ul><li>Rotinas administrativas e atendimento</li><li>Arquivo e organização de documentos</li><li>Planilhas e editor de texto</li><li>Noções de departamento pessoal</li></ul><p>Ao final, os alunos participam de um <i>encaminhamento para vagas de aprendiz</i>.</p>',
   anexos:['Ementa_Auxiliar_Administrativo.pdf'],req:'16 a 29 anos, ensino fundamental completo.',renda:true,
   docs:[D('rg',1),D('cpf',1),D('end',1),D('esc',2),D('renda',2),D('hipo','op')],docsFam:[{k:'idfam',obrig:true},{k:'renda',obrig:true},{k:'decl',obrig:false}]},
  {id:'c2',nome:'Manicure e Pedicure',local:'Unidade Ribeirão das Neves',end:'Av. Exemplo, 500 – Ribeirão das Neves/MG',lat:-19.767,lng:-44.087,vagas:20,ini:'2026-12-05',fim:'2027-01-20',pre:'2027-01-27',fin:'2027-02-03',inicio:'2027-02-15',ch:160,turno:'Tarde (13h às 17h)',
   desc:'<p>Técnicas de manicure, pedicure, <b>biossegurança</b> e empreendedorismo para quem quer trabalhar por conta própria.</p>',anexos:[],req:'A partir de 16 anos.',renda:false,
   docs:[D('rg',1),D('cpf',1),D('end','op')],docsFam:[]},
  {id:'c3',nome:'Auxiliar de Cozinha',local:'Unidade Contagem',end:'Rua Exemplo, 45 – Contagem/MG',lat:-19.932,lng:-44.054,vagas:15,ini:'2026-08-01',fim:'2026-08-31',pre:'2026-09-04',fin:'2026-09-09',inicio:'2026-09-14',ch:180,turno:'Manhã (8h às 12h)',
   desc:'<p>Boas práticas de manipulação, pré-preparo, cocção básica e organização de cozinha.</p>',anexos:[],req:'A partir de 18 anos.',renda:true,
   docs:[D('rg',1),D('cpf',1),D('end',1),D('renda',2)],docsFam:[{k:'idfam',obrig:true},{k:'renda',obrig:true}]},
  {id:'c4',nome:'Montador de Computadores',local:'Unidade Betim',end:'Rua Exemplo, 100 – Centro, Betim/MG',lat:-19.952,lng:-44.158,vagas:20,ini:'2027-01-10',fim:'2027-02-10',pre:'2027-02-17',fin:'2027-02-24',inicio:'2027-03-08',ch:120,turno:'Noite (18h30 às 21h30)',
   desc:'<p>Hardware, montagem, manutenção e instalação de sistemas.</p>',anexos:[],req:'16 a 29 anos.',renda:false,docs:[D('rg',1),D('cpf',1),D('esc',2)],docsFam:[]},
  {id:'c0',nome:'Informática Básica',local:'Unidade Betim',end:'Rua Exemplo, 100 – Centro, Betim/MG',lat:-19.952,lng:-44.158,vagas:25,ini:'2026-01-05',fim:'2026-01-30',pre:'2026-02-04',fin:'2026-02-09',inicio:'2026-02-16',ch:80,turno:'Tarde',desc:'<p>Windows, internet, e-mail e editores de texto.</p>',anexos:[],req:'',renda:false,docs:[D('rg',1)],docsFam:[],encerrada:true}
 ],
 people:[
  {id:'p1',nome:'Ana Paula Souza',apelido:'Ana',cpf:'123.456.789-09',nasc:'2006-04-12',tel:'(31) 99876-5432',email:'ana.exemplo@email.com',senha:'exemplo123',rua:'Rua das Acácias',num:'12',comp:'',bairro:'Citrolândia',cidade:'Betim',uf:'MG',end:'Rua das Acácias, 12 – Citrolândia, Betim/MG',cep:'32600-000',lat:-19.993,lng:-44.233,esc:'Ensino médio completo',renda:0,familia:fam([['Maria Souza','Mãe',1412],['José Souza','Pai',600],['Lucas Souza','Irmão',0]]),docs:{rg:{arq:'rg_ana.jpg',st:'validado'},cpf:{arq:'cpf_ana.jpg',st:'enviado'}},cons:{priv:true,email:true}},
  {id:'p2',nome:'Carlos Henrique Lima',cpf:'987.654.321-00',end:'Centro, Betim/MG',lat:-19.968,lng:-44.198,renda:1200,familia:fam([['Rosa Lima','Mãe',1200]],1),docs:allDocs(6),cons:{priv:true}},
  {id:'p3',nome:'Juliana Ferreira',cpf:'111.222.333-44',end:'Durval de Barros, Ibirité/MG',lat:-20.022,lng:-44.058,renda:0,familia:fam([['Sônia Ferreira','Mãe',1200],['Ana Ferreira','Irmã',0],['Davi Ferreira','Irmão',0],['Rita Ferreira','Avó',0]]),docs:allDocs(4),cons:{priv:true}},
  {id:'p4',nome:'Marcos Vinícius Rocha',cpf:'222.333.444-55',end:'Eldorado, Contagem/MG',lat:-19.916,lng:-44.081,renda:1500,familia:fam([['Paulo Rocha','Pai',1500]],1),docs:allDocs(6),cons:{priv:true}},
  {id:'p5',nome:'Beatriz Alves',cpf:'333.444.555-66',end:'Centro, Esmeraldas/MG',lat:-19.762,lng:-44.314,renda:0,familia:fam([['Joana Alves','Mãe',900],['Kevin Alves','Irmão',0],['Lara Alves','Irmã',0]],1),docs:allDocs(6),cons:{priv:true}},
  {id:'p6',nome:'Rafael Santos',cpf:'444.555.666-77',end:'Justinópolis, Ribeirão das Neves/MG',lat:-19.766,lng:-44.086,renda:500,familia:fam([['Cláudia Santos','Mãe',1000],['Igor Santos','Irmão',0]],1),docs:allDocs(5),cons:{priv:true}},
  {id:'p7',nome:'Luana Martins',cpf:'555.666.777-88',end:'PTB, Betim/MG',lat:-19.94,lng:-44.17,renda:0,familia:fam([['Célia Martins','Mãe',1100],['Theo Martins','Filho',0]],1),docs:allDocs(6),cons:{priv:true}},
  {id:'p8',nome:'Pedro Gomes',cpf:'666.777.888-99',end:'Barreiro, Belo Horizonte/MG',lat:-19.976,lng:-44.024,renda:800,familia:fam([['Vera Gomes','Mãe',1200],['Bia Gomes','Irmã',0],['Nina Gomes','Irmã',0]],1),docs:allDocs(6),cons:{priv:true}}
 ],
 apps:[
  {id:'a1',p:'p1',c:'c1',etapa:1,st:'ativo',interesse:false,termo:false},
  {id:'a2',p:'p1',c:'c2',etapa:0,st:'ativo'},
  {id:'a3',p:'p1',c:'c0',etapa:5,st:'aprovado',final:{media:8.7,freq:92,evals:[['Prova prática – digitação',9],['Trabalho – currículo no editor de texto',8.4]]}},
  {id:'a4',p:'p2',c:'c1',etapa:0,st:'ativo'},{id:'a5',p:'p3',c:'c1',etapa:1,st:'ativo',interesse:true},
  {id:'a6',p:'p4',c:'c1',etapa:2,st:'ativo',interesse:true},{id:'a7',p:'p5',c:'c1',etapa:0,st:'ativo'},
  {id:'a8',p:'p6',c:'c1',etapa:1,st:'ativo'},{id:'a9',p:'p7',c:'c1',etapa:0,st:'ativo'},{id:'a10',p:'p8',c:'c1',etapa:2,st:'ativo',interesse:true,termo:true},
  {id:'b1',p:'p2',c:'c3',etapa:4,st:'ativo'},{id:'b2',p:'p3',c:'c3',etapa:4,st:'ativo'},{id:'b3',p:'p5',c:'c3',etapa:4,st:'ativo'},
  {id:'b4',p:'p6',c:'c3',etapa:4,st:'ativo'},{id:'b5',p:'p7',c:'c3',etapa:4,st:'ativo'},
  {id:'b6',p:'p8',c:'c3',etapa:2,st:'espera',interesse:true,termo:true},{id:'b7',p:'p4',c:'c3',etapa:2,st:'espera',interesse:true,termo:true}
 ],
 aulas:{c3:{datas:['2026-11-24','2026-11-26','2026-12-01','2026-12-03'],pres:{'2026-11-24':{p2:1,p3:1,p5:1,p6:1,p7:1},'2026-11-26':{p2:1,p3:1,p6:1,p7:1},'2026-12-01':{p2:1,p3:1,p5:1,p7:1},'2026-12-03':{p2:1,p3:1,p5:1,p6:1,p7:1}},
   evals:[{id:'e1',nome:'Prova prática – higiene e manipulação',data:'2026-11-26',peso:1,notas:{p2:8,p3:9.5,p5:7,p6:6.5,p7:8.5},anexo:'fotos_prova_pratica.zip'}]}},
 msgs:[{id:'m1',ts:'2026-12-09 16:30',ass:'Local da entrevista da pré-seleção',corpo:'<p>Olá! A entrevista da pré-seleção do curso <b>Auxiliar Administrativo</b> será na <b>Unidade Betim</b>, no dia <b>20/01/2027, às 9h</b>.</p><p>Leve um documento com foto.</p>',dest:['p1','p3','p6'],filtro:'Auxiliar Administrativo · Pré-seleção',lidas:{p3:1}}],
 mail:[{ts:'2026-12-09 16:30',to:'3 candidatos',ass:'[Mensagem] Local da entrevista da pré-seleção'},{ts:'2026-12-09 14:02',to:'Juliana Ferreira',ass:'Você passou para a Pré-seleção – Auxiliar Administrativo'}],
 audit:[],
 admin:{email:'admin@ramacrisna.exemplo',senha:'admin123'},
 instr:[{id:'i1',nome:'Roberto Carvalho',email:'roberto@ramacrisna.exemplo',tel:'(31) 98888-1111',cursos:['c3','c0'],ativo:true,senha:'Prof2026ab',trocar:false,criado:'2026-08-20'},
  {id:'i2',nome:'Fernanda Lopes',email:'fernanda@ramacrisna.exemplo',tel:'(31) 97777-2222',cursos:['c1'],ativo:true,senha:'Fl8kq2mPz7',trocar:true,criado:'2026-12-01'}],
 vagas:[
  {id:'v1',cargo:'Auxiliar Administrativo',area:'Administrativo',empresa:'Logística Exemplo Ltda.',cidade:'Betim',sal:1650,salTxt:'+ vale-transporte e refeição',regime:'CLT',idMin:18,idMax:29,esc:'Ensino médio completo',abre:'2026-12-02',limite:'2026-12-20',email:'rh@logistica-exemplo.com.br',tel:'(31) 3000-0001',como:'Envie o currículo por e-mail com o assunto “Auxiliar Administrativo”.',desc:'<p>Atendimento telefônico, organização de arquivos e lançamentos em planilhas.</p>',status:'aberta'},
  {id:'v2',cargo:'Jovem Aprendiz – Escritório',area:'Administrativo',empresa:'Indústria Exemplo S.A.',cidade:'Contagem',sal:950,salTxt:'',regime:'Jovem Aprendiz',idMin:16,idMax:22,esc:'Cursando ensino médio',abre:'2026-12-05',limite:'2027-01-10',email:'aprendiz@industria-exemplo.com.br',tel:'(31) 3000-0002',como:'Currículo por e-mail ou entregue na portaria, de 8h às 16h.',desc:'<p>Contrato de 12 meses, 4 horas por dia, com curso teórico às sextas.</p>',status:'aberta'},
  {id:'v3',cargo:'Auxiliar de Cozinha',area:'Alimentação',empresa:'Restaurante Exemplo',cidade:'Belo Horizonte',sal:1800,salTxt:'',regime:'CLT',idMin:18,idMax:null,esc:'Ensino fundamental completo',abre:'2026-12-08',limite:'',email:'vagas@restaurante-exemplo.com.br',tel:'(31) 99000-0003',como:'Envie currículo pelo WhatsApp ou e-mail.',desc:'<p>Escala 6x1, das 10h às 18h20. Experiência com pré-preparo é um diferencial.</p>',status:'aberta'},
  {id:'v4',cargo:'Manicure e Pedicure',area:'Beleza',empresa:'Salão Exemplo',cidade:'Ribeirão das Neves',sal:null,salTxt:'Comissão de 50%',regime:'Autônomo',idMin:18,idMax:null,esc:'',abre:'2026-12-01',limite:'',email:'salao@exemplo.com.br',tel:'(31) 99000-0004',como:'Ligue ou mande mensagem para agendar um teste prático.',desc:'<p>Atendimento de terça a sábado.</p>',status:'aberta'},
  {id:'v5',cargo:'Estágio em Suporte de TI',area:'Tecnologia',empresa:'Tech Exemplo',cidade:'Betim',sal:1200,salTxt:'bolsa-auxílio',regime:'Estágio',idMin:16,idMax:24,esc:'Cursando técnico ou superior',abre:'2026-12-09',limite:'2026-12-30',email:'estagio@tech-exemplo.com.br',tel:'(31) 3000-0005',como:'Envie currículo e declaração de matrícula por e-mail.',desc:'<p>Montagem e manutenção de computadores, atendimento a usuários.</p>',status:'aberta'},
  {id:'v6',cargo:'Repositor',area:'Comércio',empresa:'Supermercado Exemplo',cidade:'Betim',sal:1550,salTxt:'',regime:'CLT',idMin:18,idMax:45,esc:'Ensino fundamental completo',abre:'2026-11-03',limite:'2026-11-20',email:'rh@super-exemplo.com.br',tel:'(31) 3000-0006',como:'Currículo por e-mail.',desc:'',status:'encerrada',encerradaEm:'2026-11-20'},
  {id:'v7',cargo:'Atendente de Loja (fim de ano)',area:'Comércio',empresa:'Loja Exemplo',cidade:'Contagem',sal:1600,salTxt:'',regime:'Temporário',idMin:18,idMax:null,esc:'Ensino médio completo',abre:'2026-10-15',limite:'2026-11-05',email:'loja@exemplo.com.br',tel:'(31) 3000-0007',como:'Currículo na loja.',desc:'',status:'encerrada',encerradaEm:'2026-11-05'}
 ]
}}
