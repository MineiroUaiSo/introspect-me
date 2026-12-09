# HANDOFF — `introspect-me` (Sistema Completo)

> Documento de continuidade para qualquer IA (Antigravity, Claude Code, Cursor, etc.) retomar este projeto imediatamente sem perda de contexto.

## 1. Visão Geral do Ecossistema
O `introspect-me` possui **3 camadas** sincronizadas:

1. **Skill Local (Antigravity & Claude Code):**
   - Antigravity: `~/.gemini/skills/introspect-me/SKILL.md`
   - Claude Code: `~/.claude/skills/introspect-me/SKILL.md`
   - Base Teórica Científica: `~/.gemini/skills/introspect-me/references/THEORY_FRAMEWORK.md` e `~/.claude/skills/introspect-me/references/THEORY_FRAMEWORK.md`
2. **Diário Privado Local (`chmod 700` / `600`, fora de qualquer repo Git):**
   - Estado atual do usuário: `~/.introspect/CURRENT_STATE.md`
   - Histórico de sessões: `~/.introspect/sessions/YYYY-MM-DD-HHMM.md`
   - Prompt Web portátil (Gemini Gem / Custom GPT / Claude Project): `~/.introspect/WEB_VERSION_PROMPT.md`
3. **Web App Online (GitHub Pages):**
   - Repositório local: `/Users/macbook/Documents/Projetos/introspect-me-web`
   - Repositório remoto: `https://github.com/MineiroUaiSo/introspect-me.git` (branch `main`)
   - URL publicada: `https://mineirouaiso.github.io/introspect-me/`

---

## 2. Arquitetura do Web App (`introspect-me-web`)

- **Stack:** HTML5 + CSS3 + Vanilla JS (`index.html`, `style.css`, `app.js`) — 100% estático para GitHub Pages, zero build step.
- **Fluxo de UX (3 telas):**
  1. `#setupView` (**Abertura inicial**): Seleção de **Perfil** (`localStorage`), **Modo** (`completa`, `check-in`, `pre-projeto`) e campo de texto inicial para **Dores Visíveis**.
  2. `#quizView` (**Questionário Focado / Wizard — 1 pergunta por vez**): Sem lista longa de chat. Exibe um card único com `FRENTE`, `ANALISE` (leitura direta sem filtro), `PERGUNTA`, opções clicáveis (`UNICA` ou `MULTIPLA`), opção fixa **"Outro (especificar / escrever minha resposta)"** com `<textarea>` expansível dentro do card, e botão **Continuar →**.
  3. `#reportView` (**Relatório Final**): Exibido quando a IA retorna `RELATORIO_FINAL:` ou `## SNAPSHOT_RESUMO`, com exportação em `.md` e modal discreto **Ver respostas** (`#transcriptModal`).

- **Protocolo de Resposta Estruturada da IA (`SYSTEM_PROMPT` em `app.js`):**
  ```text
  FRENTE: <Nome da frente atual>
  ANALISE: <1-2 frases diretas separando fato de narrativa>
  TIPO: <UNICA ou MULTIPLA>
  PERGUNTA: <Única pergunta do turno>
  OPÇÃO: <opção 1>
  OPÇÃO: <opção 2>
  OPÇÃO: <opção 3>
  ```
  Ao concluir a entrevista, a IA inicia a resposta com `RELATORIO_FINAL:`.

---

## 3. Segurança & Chaves (REGRA INVIOLÁVEL)
- **NUNCA** colocar API keys da OpenRouter (ou qualquer segredo) no código do repositório `introspect-me-web` (o GitHub Pages é público).
- O app usa modelo **BYOK (*Bring Your Own Key*)**: cada usuário informa sua **API Key normal** (não *Management/Provisioning Key*, que retorna `403`) no modal **Chave OpenRouter**, salva apenas em `localStorage` (`introspect_openrouter_key`).
- `max_tokens: 4096` está fixado no `fetch` em `app.js` para evitar erro `402` de reserva excessiva de crédito na OpenRouter.
- Modelos ativos configurados: `anthropic/claude-sonnet-4.6` (padrão), `anthropic/claude-sonnet-5.5`, `google/gemini-3.5-flash`, `google/gemini-3.1-pro-preview`, `openrouter/auto`.

---

## 4. Base Teórica Embarcada (`THEORY_FRAMEWORK.md`)
1. **COM-B (Michie et al.):** Diagnosticar trava em *Capability*, *Opportunity* ou *Motivation*.
2. **Demanda-Controle-Suporte (Karasek) + Carga Cognitiva (Sweller):** Teto de carga + rotina bimodal (*Dia Bom* vs *Piso Mínimo*).
3. **Planning Fallacy (Kahneman) + TCC (Beck):** Desconto de 30–50% em estimativas otimistas e separação Fato vs. Narrativa.
4. **Matriz de Liquidez (`Runway = Reserva / Custo Fixo`):** Veto a projetos lentos quando `Runway < 2 meses` ou há dívida rotativa.
5. **WOOP / MCII (Oettingen) + Implementation Intentions (Gollwitzer) + Process Goals (Zimmerman).**

---

## 5. Multi-Perfis no `localStorage`
- Chave `introspect_profiles_v1`: array de `{ id, name, baseContext, sessions[] }`.
- Permite criar múltiplos perfis isolados (ex.: usuário principal, noiva) e importar arquivo `.md` local (como `~/.introspect/CURRENT_STATE.md`) diretamente no navegador sem expor dados no GitHub.
