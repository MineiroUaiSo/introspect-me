# introspect-me (Web / GitHub Pages)

Versão web estática e privada (BYOK — *Bring Your Own Key* via OpenRouter no `localStorage`) da skill `introspect-me`.

## Segurança
- **Nenhuma chave de API fica armazenada no código ou no repositório.**
- Cada usuário informa sua chave da OpenRouter na interface, que fica salva exclusivamente no `localStorage` do próprio navegador.
- Recomenda-se criar uma chave na OpenRouter com **limite de gasto mensal** (ex: US\$ 5).

## Como publicar no GitHub Pages
1. Crie um repositório no GitHub (ex: `introspect-me`).
2. Faça push desta pasta (`index.html`, `style.css`, `app.js`, `README.md`).
3. Em **Settings → Pages**, selecione `Deploy from a branch` (`main` / `/ (root)`).
4. Acesse a URL gerada (`https://<seu-usuario>.github.io/introspect-me/`) no computador ou celular.
