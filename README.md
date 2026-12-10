# GerCursos – Instituto Ramacrisna

Portal de inscrições em cursos de qualificação profissional (versão de teste).

- **Candidato:** cria conta (idade calculada, CEP → cidade → distância até o curso), recupera a senha, se inscreve, envia documentos pedidos por curso, informa a família quando o curso exige renda, acompanha as 6 etapas, lê mensagens e consulta o mural de vagas de emprego.
- **Administrador:** cursos (descrição com editor, imagens e anexos; documentos obrigatórios/opcionais por etapa; renda familiar opcional), candidatos (distância, renda per capita, avanço de etapa, lista de espera e desistência), instrutores com senha gerada, mensagens com filtros de destinatários, vagas de emprego com histórico, registros.
- **Instrutor:** chamada, avaliações com notas e comprovantes, encerramento da turma com certificado e histórico.

## Rodar localmente

```bash
npm install
npm run dev
```

## Dados

Os dados ficam no MockAPI, em um único registro do recurso definido em `VITE_API_URL`
(padrão: `https://6b1ae16e9db001fe3a8a004f.mockapi.io/gerCursos`). Na primeira abertura o app cria o registro
com dados fictícios de exemplo. O administrador pode restaurá-los pelo rodapé.

O MockAPI é **público e sem autenticação**: use apenas dados fictícios. Senhas ficam em texto puro e arquivos
anexados não são enviados (só o nome é registrado). Para uso real, migrar para um backend com autenticação,
armazenamento privado de arquivos e senhas com hash (ex.: Supabase).

Acessos de exemplo:

| Perfil | E-mail | Senha |
|---|---|---|
| Candidata | ana.exemplo@email.com | exemplo123 |
| Administrador | admin@ramacrisna.exemplo | admin123 |
| Instrutor | roberto@ramacrisna.exemplo | Prof2026ab |
| Instrutora (1º acesso) | fernanda@ramacrisna.exemplo | Fl8kq2mPz7 |
