# 📚🎬 Diário de Livros e Filmes

App pessoal (PWA) para registrar livros e filmes, feito para usar no **celular Android pelo Chrome**.

- Todos os dados ficam **no próprio celular** (IndexedDB). Não existe servidor nem banco online.
- O único serviço externo para dados é o **Google Drive, só para backup**.
- Cada pessoa que abre o link tem o próprio diário, separado, no próprio aparelho.
- Funciona offline depois do primeiro carregamento e pode ser instalado na tela inicial.

---

## 🗺️ Etapas do projeto

| Etapa | O que entra | Situação |
|---|---|---|
| A | Estrutura do projeto + publicação no GitHub Pages | ✅ |
| B | Banco local (Dexie) + adicionar título com busca de capa | ✅ |
| C | Tela inicial estilo Netflix | ⏳ |
| D | Página de detalhes e edição | ⏳ |
| E | Menu lateral, favoritos, busca e listas | ⏳ |
| F | Metas e estatísticas | ⏳ |
| G | Bloqueio por PIN / biometria | ⏳ |
| H | Backup no Google Drive | ⏳ |
| I | PWA final, ícone e testes | ⏳ |

## 📁 Estrutura de pastas

```
.github/workflows/deploy.yml   → publica no GitHub Pages a cada push na main
public/                        → ícones e favicon
scripts/gerar-icones.mjs       → gera os PNGs dos ícones a partir do SVG
src/
  main.jsx, App.jsx            → entrada do app e rotas
  index.css                    → tema (cores, fontes)
  componentes/                 → peças da interface (Cabeçalho, BarraInferior, Fileira, Capa...)
  paginas/                     → telas (Início, Buscar, Adicionar, Detalhes, Favoritos, Perfil...)
  db/                          → banco local IndexedDB (Dexie)
  servicos/                    → TMDB, Google Books/Open Library, imagens, Google Drive, backup
  seguranca/                   → PIN (hash) e biometria (WebAuthn)
  utils/                       → funções auxiliares
```

---

## 🚀 Configuração passo a passo (para iniciantes)

### 1. Ativar o GitHub Pages (uma vez só)

1. Abra o repositório no GitHub (pelo navegador).
2. Vá em **Settings** (Configurações) → no menu da esquerda, **Pages**.
3. Em **Build and deployment → Source**, escolha **GitHub Actions**.
4. Pronto. A cada atualização na branch `main`, a aba **Actions** mostra o robô publicando
   (bolinha amarela = rodando, ✅ verde = publicado, ❌ vermelho = erro).

O endereço do app é `https://darkrod97.github.io/NOME-DO-REPOSITORIO/`.
Se o repositório se chamar `diario`, o endereço é **https://darkrod97.github.io/diario/**.
(Para renomear: **Settings → General → Repository name**.)

### 2. Chave da TMDB (capas e dados de filmes) — etapa B

1. Crie uma conta grátis em https://www.themoviedb.org/signup e confirme o e-mail.
2. Acesse https://www.themoviedb.org/settings/api e clique em **Create / Request an API Key**.
3. Escolha **Developer**, aceite os termos e preencha o formulário (uso pessoal, site: o endereço do seu GitHub Pages).
4. Copie a **API Key** (a curta, de 32 caracteres).
5. No GitHub: **Settings → Secrets and variables → Actions → New repository secret**
   - Name: `VITE_TMDB_KEY`
   - Secret: cole a chave → **Add secret**.

> ⚠️ Essa chave fica visível dentro do app no navegador. Para a TMDB isso é aceitável (é só leitura e gratuita).
>
> Sem a chave (ou se a TMDB não encontrar o filme), o app busca na **Wikipédia** automaticamente.
> E sempre dá para escolher uma foto da galeria como capa.

### 3. Chave do Google Books (opcional) — etapa B

Funciona sem chave, mas com limite de buscas menor. Se quiser:
1. No Google Cloud (veja o passo 4), menu **APIs e serviços → Biblioteca**, ative **Books API**.
2. **APIs e serviços → Credenciais → Criar credenciais → Chave de API**.
3. Clique em **Restringir chave**: em *Restrições de aplicativo* escolha **Sites** e adicione
   `https://darkrod97.github.io/*`; em *Restrições de API* escolha **Books API**.
4. Salve no GitHub como secret `VITE_GOOGLE_BOOKS_KEY`.

### 4. Google Cloud + Drive API + Client ID (backup) — etapa H

*(o passo a passo detalhado será completado na etapa H)*

1. Acesse https://console.cloud.google.com e entre com sua conta Google.
2. No topo, clique no seletor de projetos → **Novo projeto** → nome `Diario` → **Criar**. (É grátis.)
3. Menu ☰ → **APIs e serviços → Biblioteca** → procure **Google Drive API** → **Ativar**.
4. **APIs e serviços → Tela de permissão OAuth** (ou *Google Auth Platform*):
   - Tipo de usuário: **Externo**; nome do app, seu e-mail de suporte e de contato.
   - Em **Escopos (Data access)**, adicione `.../auth/drive.file`.
   - Em **Público-alvo (Audience) → Usuários de teste**, adicione seu e-mail (e de quem mais for usar).
5. **APIs e serviços → Credenciais → Criar credenciais → ID do cliente OAuth**:
   - Tipo: **Aplicativo da Web**.
   - **Origens JavaScript autorizadas**: `https://darkrod97.github.io` (sem barra e sem /diario no final).
     Para testar no computador, adicione também `http://localhost:5173`.
   - Criar → copie o **ID do cliente** (termina em `.apps.googleusercontent.com`).
6. Salve no GitHub como secret `VITE_GOOGLE_CLIENT_ID`.

---

## 💻 Rodar no computador (opcional)

Precisa do [Node.js](https://nodejs.org) 22 ou mais novo.

```bash
npm install
cp .env.example .env   # e preencha as chaves
npm run dev            # abre em http://localhost:5173
```

Para gerar os ícones de novo depois de mudar `public/favicon.svg`: `npm i -D playwright && npm run icones`.
