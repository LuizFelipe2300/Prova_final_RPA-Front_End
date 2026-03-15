# Cadastro de Pessoas (Front-end)

Interface web para cadastro e gerenciamento de pacientes, consumindo uma API REST local.

## Funcionalidades
- Listar pacientes cadastrados
- Criar, editar e remover cadastros
- Buscar por nome em tempo real
- Exibir status da API e ultima sincronizacao

## Estrutura
- `index.html`
- `styles.css`
- `app.js`

## Como rodar
1. Suba a API em `http://127.0.0.1:8000`.
2. Abra `index.html` no navegador.

Opcional (servidor estatico simples):
```bash
python -m http.server 5500
```
Depois acesse `http://localhost:5500`.

## Configurar URL da API
Edite a constante `API_URL` no inicio de `app.js`.

## Endpoints esperados
- `GET /pessoas` -> lista de pessoas
- `POST /pessoas` -> cria pessoa
- `PUT /pessoas/{id}` -> atualiza pessoa
- `DELETE /pessoas/{id}` -> remove pessoa

Exemplo de payload:
```json
{
  "nome": "Ana Souza",
  "idade": 34,
  "doenca_previa": "Sim"
}
```
