# 📚🎬 Diário de Livros e Filmes

App pessoal (PWA) para registrar livros e filmes, feito para usar no **celular Android pelo Chrome**.
Endereço: **https://darkrod97.github.io/diario/**

- Todos os dados ficam **no próprio celular** (IndexedDB). Não existe servidor nem banco online.
- O único serviço externo para dados é o **Google Drive, só para backup**.
- Cada pessoa que abre o link tem o próprio diário, separado, no próprio aparelho.
- Funciona offline depois do primeiro carregamento e pode ser instalado na tela inicial.

---

## ✨ Funções

| Etapa | O que entrou |
|---|---|
| A | Estrutura (React + Vite + Tailwind), publicação automática no GitHub Pages |
| B | Banco local (Dexie), busca com capa: TMDB/Wikipédia (filmes), Google Books/Open Library (livros), foto da galeria, ficha completa, rascunho automático |
| C | Tela inicial estilo Netflix: banner de destaque, fileiras por status/gênero, deslizar para trocar Livros/Filmes |
| D | Página de detalhes (spoiler escondido, progresso de leitura), edição e exclusão |
| E | Menu lateral, Favoritos, Busca com filtros, Listas personalizadas, Quero ler/assistir, Abandonados |
| F | Meta do ano e Estatísticas (gráfico por mês, médias, páginas, horas, gênero favorito) |
| G | Bloqueio por PIN (só o hash é guardado), digital (WebAuthn), bloqueio automático, “Esqueci o PIN” |
| H | Backup automático no Google Drive (.json + .html), restaurar, mantém os 10 mais recentes |
| I | PWA (ícone, instalação, offline) e testes |

## 📁 Estrutura de pastas

```
.github/workflows/deploy.yml   → publica no GitHub Pages a cada push na main
public/                        → ícones e favicon
scripts/gerar-icones.mjs       → gera os PNGs dos ícones a partir do SVG
src/
  main.jsx, App.jsx            → entrada do app e rotas (telas)
  index.css                    → tema (cores, fontes)
  componentes/                 → peças da interface (Capa, Fileira, Estrelas, Formulário, Menu…)
  paginas/                     → telas (Início, Buscar, Adicionar, Detalhes, Favoritos, Perfil, Backup…)
  db/                          → banco local IndexedDB (Dexie): títulos, listas
  servicos/                    → TMDB, livros, Wikipédia, imagens, Google Drive, backup
  seguranca/                   → PIN (hash), digital (WebAuthn), tela de bloqueio
  utils/                       → formatação, estatísticas, estado compartilhado
```

---

## 🚀 Configuração passo a passo

### 1. GitHub Pages (já feito ✅)

**Settings → Pages → Source: GitHub Actions.** A cada atualização na branch `main`, a aba **Actions**
mostra a publicação (🟡 rodando, ✅ publicado, ❌ erro).

### 2. Chave da TMDB — filmes (já feito ✅)

Secret `VITE_TMDB_KEY` em **Settings → Secrets and variables → Actions**.
Sem a chave (ou se a TMDB não achar o filme), o app busca na Wikipédia. A chave fica visível no
navegador; para a TMDB isso é aceitável.

### 3. Chave do Google Books (opcional)

Funciona sem chave, com limite menor de buscas. Para usar uma: no Google Cloud (passo 4) ative a
**Books API**, crie uma **Chave de API** restrita a sites `https://darkrod97.github.io/*` e salve como
secret `VITE_GOOGLE_BOOKS_KEY`.

### 4. Backup no Google Drive — criar o Client ID (grátis)

Faça pelo computador se puder (é mais fácil), mas funciona no celular também.

**4.1 Criar o projeto**
1. Acesse https://console.cloud.google.com e entre com a sua conta Google.
2. Se pedir, aceite os termos e escolha o país.
3. No topo, clique em **Selecionar projeto** → **Novo projeto**.
4. Nome: `Diario` → **Criar**. Espere uns segundos e selecione o projeto no topo.
   (Não precisa de cartão de crédito.)

**4.2 Ativar a API do Drive**
1. Menu ☰ → **APIs e serviços** → **Biblioteca**.
2. Pesquise **Google Drive API** → abra → **Ativar**.

**4.3 Tela de permissão (o que aparece quando você conecta)**
1. Menu ☰ → **APIs e serviços** → **Tela de permissão OAuth** (pode aparecer como **Google Auth Platform**).
2. Clique em **Começar** / **Configurar**:
   - Nome do app: `Diário de Livros e Filmes`
   - E-mail de suporte: o seu
   - Público-alvo: **Externo**
   - Dados de contato: o seu e-mail → aceite a política → **Criar**.
3. Em **Acesso a dados** (Data access) → **Adicionar ou remover escopos** → procure
   `drive.file` (“Ver, editar, criar e excluir apenas os arquivos do Google Drive que você usa com este app”)
   → marque → **Atualizar** → **Salvar**.
4. Em **Público-alvo** (Audience) → **Usuários de teste** → **Adicionar usuários** → coloque o seu
   e-mail do Gmail (e o de quem mais for usar o backup) → **Salvar**.
   > Enquanto o app estiver “em teste”, só esses e-mails conseguem conectar, e o Google mostra um aviso
   > “O Google não verificou este app” — toque em **Continuar**. É normal para app pessoal.

**4.4 Criar o Client ID**
1. Menu ☰ → **APIs e serviços** → **Credenciais** (ou **Clientes** no Google Auth Platform).
2. **Criar credenciais** → **ID do cliente OAuth**.
3. Tipo de aplicativo: **Aplicativo da Web**. Nome: `Diario web`.
4. Em **Origens JavaScript autorizadas** → **Adicionar URI** → `https://darkrod97.github.io`
   (exatamente assim: sem barra no final e sem `/diario`).
5. Deixe “URIs de redirecionamento” vazio → **Criar**.
6. Copie o **ID do cliente** (termina em `.apps.googleusercontent.com`). Não precisa da “chave secreta”.

**4.5 Colocar no GitHub**
1. Repositório → **Settings → Secrets and variables → Actions → New repository secret**.
2. Name: `VITE_GOOGLE_CLIENT_ID` · Secret: cole o ID → **Add secret**.
3. Republique: aba **Actions** → **Publicar no GitHub Pages** → **Run workflow** → **Run workflow**.
4. No app: ☰ → **Backup** → **Conectar Google Drive**.

> O token do Google dura cerca de 1 hora. Depois disso, se houver alterações, aparece um ☁️ com
> bolinha amarela no topo: toque nele para reconectar e o backup é feito na hora.

---

## 📱 Como testar no Android

1. Abra **https://darkrod97.github.io/diario/** no Chrome e crie o PIN.
2. Instale: ⋮ → **Adicionar à tela inicial** (ou o botão “Instalar” da dica).
3. Adicione livros e filmes pelo **＋**, marque favoritos, notas, datas de conclusão.
4. Veja o Início (fileiras), Detalhes, Busca, Favoritos, Listas, Meta e Estatísticas.
5. Configurações: ative a digital, escolha o tempo de bloqueio.
6. Modo avião: o app e as capas continuam funcionando.

## 💻 Rodar no computador (opcional)

Precisa do [Node.js](https://nodejs.org) 22+.

```bash
npm install
cp .env.example .env   # e preencha as chaves
npm run dev            # http://localhost:5173
```

Para testar o backup localmente, adicione `http://localhost:5173` às origens autorizadas do Client ID.
Para gerar os ícones de novo depois de mudar `public/favicon.svg`: `npm i -D playwright && npm run icones`.
