# API REST — Usuários e Tarefas

Projeto didático de uma API REST simples em Node.js + Express, com CRUD de **usuários** e **tarefas** usando SQLite.

Material de apoio à disciplina — SENAC / UC3.

---

## Objetivo

Servir como **referência de implementação** para a atividade de API REST. O código mostra como montar rotas, usar banco SQLite e armazenar senhas com `bcrypt`.

---

## Stack

- Node.js 18+
- Express 4
- SQLite (`sqlite`, `sqlite3`)
- bcrypt
- Nodemon (apenas em desenvolvimento)
- ES Modules (`import` / `export`)

---

## Estrutura de pastas

```
projeto-senac-back/
├── package.json
├── index.js                 # ponto de entrada do servidor
├── README.md
└── src/
    ├── controllers/
    │   ├── usuariosController.js
    │   └── tarefasController.js
    ├── data/
    │   ├── db.js
    │   └── database.db       # arquivo SQLite gerado em tempo de execução
    └── routes/
        ├── usuariosRoutes.js
        └── tarefasRoutes.js
```

### Responsabilidade de cada camada

| Camada | Responsabilidade |
|---|---|
| `index.js` | Sobe o Express, registra middlewares e monta as rotas. |
| `routes/` | Mapeia verbo HTTP + caminho para a função do controller. |
| `controllers/` | Implementa a lógica de CRUD, validações e respostas HTTP. |
| `data/db.js` | Gerencia a conexão SQLite e cria tabelas se necessário. |

---

## Como rodar

Pré-requisito: Node.js 18 ou superior instalado (`node -v`).

```bash
# instalar dependências
npm install

# rodar em modo desenvolvimento (recarregamento automático)
npm run dev

# ou rodar normalmente
npm start
```

O servidor sobe em `http://localhost:3000`.

---

## Endpoints

Base URL: `http://localhost:3000`

### Raiz — `/`

- GET `/` — retorno JSON de health check com recursos disponíveis.

### Usuários — `/usuarios`

| Verbo | Caminho | Descrição |
|---|---|---|
| GET | `/usuarios` | Lista todos os usuários |
| GET | `/usuarios/:id` | Busca usuário por id |
| POST | `/usuarios` | Cria novo usuário |
| PUT | `/usuarios/:id` | Atualiza usuário |
| DELETE | `/usuarios/:id` | Remove usuário |

**Modelo de usuário retornado**

```json
{
  "id": 1,
  "nome": "Maria",
  "email": "maria@example.com",
  "telefone": "27999999999"
}
```

**Campos obrigatórios no POST:** `nome`, `email`, `telefone`, `senha`.

O endpoint de criação criptografa a senha com `bcrypt` e não retorna o campo `senha` na resposta.

### Tarefas — `/tarefas`

| Verbo | Caminho | Descrição |
|---|---|---|
| GET | `/tarefas` | Lista todas as tarefas |
| GET | `/tarefas/usuario/:usuarioId` | Lista tarefas de um usuário |
| GET | `/tarefas/:id` | Busca tarefa por id |
| POST | `/tarefas` | Cria nova tarefa |
| PUT | `/tarefas/:id` | Atualiza tarefa |
| DELETE | `/tarefas/:id` | Remove tarefa |

**Modelo de tarefa**

```json
{
  "id": 1,
  "titulo": "Estudar Node",
  "concluida": false,
  "usuarioId": 1
}
```

**Campos obrigatórios no POST:** `titulo`, `usuarioId`.

O `usuarioId` deve existir na tabela de usuários; caso contrário, o servidor retorna erro 400.

---

## Exemplos de requisição (curl)

### Listar usuários

```bash
curl http://localhost:3000/usuarios
```

### Criar usuário

```bash
curl -X POST http://localhost:3000/usuarios \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Maria",
    "email": "maria@example.com",
    "telefone": "27988887777",
    "senha": "123456"
  }'
```

### Atualizar usuário

```bash
curl -X PUT http://localhost:3000/usuarios/1 \
  -H "Content-Type: application/json" \
  -d '{ "telefone": "27911112222" }'
```

### Remover usuário

```bash
curl -X DELETE http://localhost:3000/usuarios/1
```

### Criar tarefa vinculada a um usuário

```bash
curl -X POST http://localhost:3000/tarefas \
  -H "Content-Type: application/json" \
  -d '{ "titulo": "Estudar Node", "usuarioId": 1 }'
```

### Listar tarefas de um usuário

```bash
curl http://localhost:3000/tarefas/usuario/1
```

### Buscar tarefa por id

```bash
curl http://localhost:3000/tarefas/1
```

### Atualizar tarefa

```bash
curl -X PUT http://localhost:3000/tarefas/1 \
  -H "Content-Type: application/json" \
  -d '{ "concluida": true }'
```

### Remover tarefa

```bash
curl -X DELETE http://localhost:3000/tarefas/1
```

---

## Códigos de status usados

| Código | Quando |
|---|---|
| 200 | Requisições bem-sucedidas em GET, PUT e DELETE |
| 201 | Recurso criado com sucesso (POST) |
| 400 | Body inválido / campos obrigatórios ausentes / referência inexistente |
| 404 | Recurso não encontrado por id |
| 409 | E-mail já cadastrado |

---

## Conceitos de JavaScript e Node.js exercitados

- **Express:** rotas, middlewares e JSON body parser
- **SQLite:** persistência leve com `sqlite` e `sqlite3`
- **bcrypt:** hash de senhas antes de salvar no banco
- **Módulos ES:** `import` / `export`
- **CORS:** origem permitida em `index.js`

---

## Limitações conhecidas

- SQLite local com dados persistidos em `src/data/database.db`.
- Senha armazenada como hash, mas sem autenticação completa.
- Não há validação avançada de formato de email ou telefone.
- Sem tratamento global de erros centralizado.

---

## Próximos passos sugeridos

- Implementar listagem de tarefas por usuário
- Criar endpoints de `GET /tarefas/:id`, `PUT /tarefas/:id`, `DELETE /tarefas/:id`
- Adicionar autenticação e autorização
- Validar formatos de email e telefone
