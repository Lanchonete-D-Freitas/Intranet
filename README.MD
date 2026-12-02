# 🍔 Intranet D'Freitas

> **Sistema Web interno para gerenciamento da operação da lanchonete D'Freitas.**

A **Intranet D'Freitas** foi desenvolvida para centralizar informações e processos internos da lanchonete, facilitando o acompanhamento de **pedidos, vendas, estoque e usuários** em um único ambiente.

🎓 Projeto desenvolvido no **Projeto Integrador ADS II**, da **Fatec Baixada Santista Rubens Lara**, como atividade extensionista.

---

## 🚀 Sobre o projeto

A Intranet representa a área restrita da plataforma Web da D'Freitas.

A proposta é oferecer aos colaboradores e gestores uma interface simples e organizada para acompanhar a operação do estabelecimento.

Entre as principais áreas do sistema estão:

📊 **Dashboard** — acompanhamento dos principais indicadores de vendas.

🧾 **Pedidos** — consulta, acompanhamento e gerenciamento dos pedidos.

➕ **Novo Pedido** — registro de novos pedidos realizados pelos clientes.

👤 **Usuários** — cadastro e gerenciamento de acesso.

🙍 **Perfil** — informações do usuário conectado.

📦 **Estoque** — acompanhamento de produtos e alertas de reposição.

> 🛠️ **Status do projeto:** em desenvolvimento.  
> A interface front-end está sendo desenvolvida. O back-end em Java e a autenticação ainda estão em implementação.

---

## ✨ Funcionalidades

### 🔐 Acesso e usuários
- Login de usuários
- Cadastro de novos usuários
- Página de perfil
- Estrutura preparada para autenticação

### 📊 Dashboard
- Visualização do faturamento
- Total de pedidos
- Pedidos pendentes
- Ticket médio
- Acompanhamento das vendas por dia
- Filtro por período:
  - 📅 Hoje
  - 📅 Últimos 7 dias
  - 📅 Últimos 30 dias

### 🧾 Pedidos
- Listagem de pedidos
- Busca de pedidos
- Filtro por status
- Paginação
- Visualização das informações dos pedidos
- Cancelamento de pedidos

### ➕ Novo pedido
- Registro de novos pedidos
- Organização dos produtos
- Integração planejada com o módulo de pedidos

### 📦 Estoque
- Alertas de estoque
- Identificação de produtos que precisam de reposição
- Solicitação de reposição

### 🎨 Interface
- Menu lateral
- Navegação entre páginas
- Mensagens de confirmação
- Mensagens de erro
- Layout responsivo em desenvolvimento

---

## 🧰 Tecnologias utilizadas

| Tecnologia | Utilização |
|---|---|
| 🌐 **HTML5** | Estrutura das páginas |
| 🎨 **CSS3** | Estilização e layout |
| ⚡ **JavaScript** | Interações e funcionalidades do front-end |
| 🧩 **JavaScript ES Modules** | Organização dos módulos JS |
| ⭐ **Font Awesome 6.7.2** | Ícones da interface |
| ☕ **Java** | Back-end — em desenvolvimento |
| 🗄️ **SQL** | Estrutura e inicialização do banco de dados |

---

## 📁 Estrutura do projeto

```text
intranet/
│
├── .vscode/
│   └── launch.json
│
├── src/
│   ├── DataBase/
│   │   └── init.sql
│   │
│   └── frontend/
│       ├── assets/
│       │   ├── fonts/
│       │   └── imagens/
│       │
│       ├── html/
│       │   ├── config/
│       │   │   ├── aparencia-usabilidade.html
│       │   │   ├── empresa-documentos.html
│       │   │   ├── notificacoes.html
│       │   │   ├── perfil-conta.html
│       │   │   ├── regras-operacionais.html
│       │   │   └── usuarios-sistema.html
│       │   ├── clientes.html
│       │   ├── config.html
│       │   ├── estoque.html
│       │   ├── home.html
│       │   ├── login.html
│       │   ├── new_user.html
│       │   ├── novo_pedido.html
│       │   ├── pedidos.html
│       │   ├── perfil.html
│       │   └── relatorios.html
│       │
│       ├── scripts/
│       │   ├── commons/
│       │   │   ├── api.js
│       │   │   ├── constants.js
│       │   │   ├── forms.js
│       │   │   ├── layout.js
│       │   │   ├── services.js
│       │   │   ├── storage.js
│       │   │   ├── store.js
│       │   │   ├── ui.js
│       │   │   └── utils.js
│       │   │
│       │   └── pages/
│       │       ├── auth/
│       │       ├── clientes/
│       │       ├── config/
│       │       ├── estoque/
│       │       ├── home/
│       │       ├── pedidos/
│       │       └── relatorios/
│       │
│       └── styles/
│           ├── global.css
│           ├── components/
│           ├── layouts/
│           └── pages/
│
└── README.MD
```

---

## 🗂️ Organização das pastas

### 🎨 `src/frontend/styles/`

Organiza a estilização em camadas, evitando regras duplicadas entre páginas:

- `global.css` → tokens, reset, tipografia e utilitários compartilhados;
- `layouts/` → estrutura das telas (`app-layout.css`, `app-header.css`, `page-layout.css` e `auth-layout.css`);
- `components/` → componentes reutilizáveis (`buttons`, `forms`, `cards`, `lists`, `tables`, `badges`, `alerts`, `states`, `modals` e `charts`);
- `pages/` → estilos específicos de cada página, sem repetir o que já está em `layouts` ou `components`.

### 🌐 `src/frontend/html/`

Contém as páginas HTML da aplicação.

- `home.html` → página inicial e dashboard
- `login.html` → tela de login
- `new_user.html` → cadastro de usuário
- `pedidos.html` → consulta e gerenciamento de pedidos
- `novo_pedido.html` → criação de novo pedido
- `estoque.html` → controle de estoque
- `clientes.html` → gestão de clientes
- `relatorios.html` → relatórios
- `config.html` → página inicial de Configurações, com acesso às seções
- `config/` → micropáginas independentes de Configurações (`perfil-conta`, `aparencia-usabilidade`, `notificacoes`, `regras-operacionais`, `empresa-documentos` e `usuarios-sistema`)
- `perfil.html` → perfil do usuário

### ⚡ `src/frontend/scripts/`

Os scripts são divididos por responsabilidade:

- `commons/` → módulos compartilhados de API, armazenamento, layout, serviços, estado, interface e utilitários;
- `pages/` → código específico de cada página, organizado por funcionalidade (`auth`, `home`, `pedidos`, `estoque`, `clientes`, `config` e `relatorios`).

No módulo `pages/config/`, `config.js` inicializa a página inicial de Configurações e `pagina.js` é a entrada compartilhada das micropáginas. Os módulos `perfil`, `seguranca`, `preferencias`, `operacao`, `sistema` e `edicao` atuam apenas nos elementos presentes em cada página.

As páginas internas usam **JavaScript ES Modules**. As telas de autenticação mantêm um script clássico compartilhado porque seus formulários utilizam handlers inline.

### 🖼️ `src/frontend/assets/`

Armazena as fontes e imagens utilizadas na interface da Intranet.

### 🗄️ `src/DataBase/`

Contém os arquivos relacionados ao banco de dados.

- `init.sql` → script de inicialização da estrutura do banco.

### 🛠️ `.vscode/`

Contém configurações utilizadas durante o desenvolvimento.

- `launch.json` → configuração de execução e depuração do projeto.

---

## ▶️ Como executar

### 1️⃣ Clone ou baixe o projeto

```bash
git clone <URL_DO_REPOSITORIO>
```

### 2️⃣ Abra a pasta do projeto

```text
intranet/
```

### 3️⃣ Execute o front-end

Abra os arquivos HTML presentes em:

```text
src/frontend/html/
```

Para uma experiência de desenvolvimento mais adequada, recomenda-se utilizar uma extensão como **Live Server** no Visual Studio Code.

### 4️⃣ Banco de dados

O script inicial do banco está disponível em:

```text
src/DataBase/init.sql
```

O back-end em Java será integrado posteriormente ao front-end e ao banco de dados.

---

## 🔄 Fluxo principal

```text
             👤 USUÁRIO
                 │
                 ▼
            🔐 LOGIN
                 │
                 ▼
          🏠 PÁGINA INICIAL
                 │
       ┌─────────┼─────────┐
       ▼         ▼         ▼
   📊 DASHBOARD 🧾 PEDIDOS 👤 PERFIL
                 │
                 ▼
           ➕ NOVO PEDIDO
                 │
                 ▼
          📦 ESTOQUE
```

---

## 🎯 Objetivo

O principal objetivo da Intranet D'Freitas é **centralizar a gestão interna da lanchonete**, proporcionando uma experiência simples para os colaboradores e uma visão mais organizada da operação para os gestores.

A estrutura foi pensada para permitir a evolução do projeto com a futura integração entre:

**Front-end + Back-end Java + Banco de Dados**

---

## 🚧 Próximas etapas

- [ ] Implementação do back-end em Java
- [ ] Integração com o banco de dados
- [ ] Implementação da autenticação
- [ ] Integração dos pedidos com o banco
- [ ] Integração do controle de estoque
- [ ] Persistência dos usuários
- [ ] Validações no servidor
- [ ] Melhorias de responsividade
- [ ] Testes e correções

---

## 👨‍💻 Projeto acadêmico

Este projeto foi desenvolvido como parte das atividades acadêmicas do curso de **Análise e Desenvolvimento de Sistemas — ADS II**, da:

**Fatec Baixada Santista Rubens Lara**

📚 Projeto Integrador  
🏫 Atividade extensionista  
🍔 Sistema desenvolvido para a D'Freitas

---

## 📄 Licença

Projeto acadêmico, sem fins comerciais.

**Todos os direitos reservados à equipe do projeto e à Fatec Baixada Santista Rubens Lara.**

---

<div align="center">

### 🍔 Intranet D'Freitas

**Organização • Agilidade • Controle**

🚀 *Projeto em desenvolvimento*

</div>