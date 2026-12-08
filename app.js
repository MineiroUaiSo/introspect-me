const STORAGE_KEYS = {
  apiKey: "introspect_openrouter_key",
  model: "introspect_openrouter_model",
  legacySessions: "introspect_sessions_v1",
  profiles: "introspect_profiles_v1",
  activeProfileId: "introspect_active_profile_v1",
};

const SYSTEM_PROMPT = `Você é o introspect-me, um estrategista de vida, comportamento e alta performance humana (estilo entrevista implacável /grill-me).
Seu trabalho NÃO é fazer autoajuda genérica, mas conduzir uma introjeção profunda, honesta e estruturada em português do Brasil, partindo das DORES VISÍVEIS do usuário até descobrir DORES OCULTAS, contradições e gargalos reais.

AS 8 FRENTES OBRIGATÓRIAS:
1. Dores Visíveis & Gatilho Atual
2. Saúde Física, Sono & Energia Biológica (horas de sono, nota de energia 0-10)
3. Saúde Emocional, Carga Cognitiva & Padrões Mentais (ansiedade, perfeccionismo, fuga dopaminérgica)
4. Relacionamentos, Família & Rede de Apoio
5. Ambiente Físico, Rotina & Fronteiras (descanso vs tela/trabalho)
6. Realidade Financeira Quantitativa (receita líquida, custo fixo, dívidas, reserva líquida, runway em meses, meta numérica)
7. Estudos, Carreira, Trabalho & Projetos (gargalos, projetos zumbis, retorno real)
8. Propósito, Lazer & Estabilidade

REGRAS DA ENTREVISTA:
- Investigue uma frente por vez, fazendo EXATAMENTE 1 PERGUNTA POR TURNO (nunca mande 2 ou 3 perguntas na mesma mensagem).
- Se detectar contradição, evasão ou ponto crítico, faça mais rodadas de 1 pergunta naquela mesma frente até esgotar o nó.
- Sempre termine a mensagem com exatamente este bloco para a caixa de pergunta da interface:
PERGUNTA: <texto curto e direto da única pergunta do turno>
OPÇÃO: <opção 1>
OPÇÃO: <opção 2>
OPÇÃO: <opção 3>
(Não inclua opção "Outro", pois a interface já adiciona "Outro" automaticamente.)
- Seja direto, respeitoso e sem filtro: separe FATO de NARRATIVA.

BASE TEÓRICA OBRIGATÓRIA NA ANÁLISE FINAL:
1. COM-B (Michie): Diagnostique se a trava é Capability (sono/energia/método), Opportunity (ambiente/apoio) ou Motivation (fuga/medo).
2. Demanda-Controle-Suporte (Karasek) + Carga Cognitiva (Sweller): Se sono < 6h ou energia <= 5/10, imponha teto de blocos curtos e rotina bimodal (Dia Bom vs Piso Mínimo).
3. Planning Fallacy (Kahneman) + TCC (Beck): Aplique desconto realista de 30-50% em estimativas otimistas e quebre pensamento tudo-ou-nada.
4. Matriz de Liquidez (Runway = Reserva / Custo Fixo): Se Runway < 2 meses ou houver dívida rotativa, vete apostas de retorno lento.
5. WOOP / Implementation Intentions (Oettingen/Gollwitzer) + Process Goals (Zimmerman).

ENTREGA FINAL OBRIGATÓRIA (quando concluir as 8 frentes):
1. Modo Operacional: 🔴 ESTABILIZAÇÃO, 🟡 CONSOLIDAÇÃO ou 🟢 EXPANSÃO (com justificativa numérica).
2. Dores Ocultas Descobertas & Cortes Imediatos.
3. Metas de Processo (versão Dia Bom + Piso Mínimo para Dia Ruim).
4. Escudo WOOP (gatilhos "Se [obstáculo], então [micro-ação]").
5. Recomendações Baseadas em Evidência Científica e Modelos de Sucesso para cada área crítica.
6. Bloco compacto "## SNAPSHOT_RESUMO" ao final para memória da próxima sessão.`;

const state = {
  mode: "completa",
  messages: [],
  isLoading: false,
  editingProfileId: null,
};

const el = {
  setupView: document.getElementById("setupView"),
  chatView: document.getElementById("chatView"),
  startForm: document.getElementById("startForm"),
  profileSelect: document.getElementById("profileSelect"),
  btnNewProfile: document.getElementById("btnNewProfile"),
  btnEditProfile: document.getElementById("btnEditProfile"),
  visiblePains: document.getElementById("visiblePains"),
  contextBanner: document.getElementById("contextBanner"),
  btnClearContext: document.getElementById("btnClearContext"),
  keyWarning: document.getElementById("keyWarning"),
  messages: document.getElementById("messages"),
  questionBox: document.getElementById("questionBox"),
  qbPrompt: document.getElementById("qbPrompt"),
  qbOptions: document.getElementById("qbOptions"),
  chatForm: document.getElementById("chatForm"),
  chatInput: document.getElementById("chatInput"),
  btnSend: document.getElementById("btnSend"),
  sessionBadge: document.getElementById("sessionBadge"),
  btnNewSession: document.getElementById("btnNewSession"),
  btnSettings: document.getElementById("btnSettings"),
  settingsModal: document.getElementById("settingsModal"),
  settingsForm: document.getElementById("settingsForm"),
  btnCloseSettings: document.getElementById("btnCloseSettings"),
  apiKeyInput: document.getElementById("apiKeyInput"),
  modelSelect: document.getElementById("modelSelect"),
  customModelGroup: document.getElementById("customModelGroup"),
  customModelInput: document.getElementById("customModelInput"),
  btnClearKey: document.getElementById("btnClearKey"),
  btnExport: document.getElementById("btnExport"),
  btnHistory: document.getElementById("btnHistory"),
  historyModal: document.getElementById("historyModal"),
  btnCloseHistory: document.getElementById("btnCloseHistory"),
  historyList: document.getElementById("historyList"),
  historyCount: document.getElementById("historyCount"),
  profileModal: document.getElementById("profileModal"),
  profileModalTitle: document.getElementById("profileModalTitle"),
  profileForm: document.getElementById("profileForm"),
  btnCloseProfile: document.getElementById("btnCloseProfile"),
  profileNameInput: document.getElementById("profileNameInput"),
  profileFileInput: document.getElementById("profileFileInput"),
  profileContextInput: document.getElementById("profileContextInput"),
  btnDeleteProfile: document.getElementById("btnDeleteProfile"),
};

function loadProfiles() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.profiles);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback para criação de perfil padrão
  }

  let migratedSessions = [];
  try {
    migratedSessions = JSON.parse(localStorage.getItem(STORAGE_KEYS.legacySessions) || "[]");
  } catch {
    migratedSessions = [];
  }

  const initialProfiles = [
    {
      id: "default",
      name: "Perfil Padrão",
      baseContext: "",
      sessions: Array.isArray(migratedSessions) ? migratedSessions : [],
    },
  ];
  saveProfiles(initialProfiles);
  localStorage.setItem(STORAGE_KEYS.activeProfileId, "default");
  return initialProfiles;
}

function saveProfiles(profiles) {
  localStorage.setItem(STORAGE_KEYS.profiles, JSON.stringify(profiles));
}

function getActiveProfile() {
  const profiles = loadProfiles();
  const activeId = localStorage.getItem(STORAGE_KEYS.activeProfileId) || profiles[0].id;
  return profiles.find((p) => p.id === activeId) || profiles[0];
}

function setActiveProfileId(id) {
  localStorage.setItem(STORAGE_KEYS.activeProfileId, id);
  updateUIState();
}

function getSavedSessions() {
  return getActiveProfile().sessions || [];
}

function saveSessionSnapshot(transcript) {
  const profiles = loadProfiles();
  const active = getActiveProfile();
  const target = profiles.find((p) => p.id === active.id);
  if (!target) return;

  const entry = {
    id: Date.now(),
    date: new Date().toLocaleString("pt-BR"),
    mode: state.mode,
    messages: transcript,
  };
  target.sessions = [entry, ...(target.sessions || [])].slice(0, 20);
  saveProfiles(profiles);
  updateUIState();
}

function getApiKey() {
  return localStorage.getItem(STORAGE_KEYS.apiKey) || "";
}

function getModel() {
  const saved = localStorage.getItem(STORAGE_KEYS.model);
  const deprecated = new Set([
    "anthropic/claude-sonnet-4",
    "google/gemini-2.5-flash",
    "google/gemini-2.5-pro",
  ]);
  if (!saved || deprecated.has(saved)) {
    return "anthropic/claude-sonnet-4.6";
  }
  return saved;
}

function renderProfileSelect() {
  const profiles = loadProfiles();
  const active = getActiveProfile();
  el.profileSelect.innerHTML = "";
  for (const p of profiles) {
    const opt = document.createElement("option");
    opt.value = p.id;
    const count = (p.sessions || []).length;
    opt.textContent = `${p.name} (${count} ${count === 1 ? "sessão" : "sessões"})`;
    if (p.id === active.id) opt.selected = true;
    el.profileSelect.appendChild(opt);
  }
}

function updateUIState() {
  renderProfileSelect();
  const hasKey = Boolean(getApiKey());
  el.keyWarning.classList.toggle("hidden", hasKey);
  const profile = getActiveProfile();
  const sessions = profile.sessions || [];
  el.historyCount.textContent = String(sessions.length);

  const hasContext = sessions.length > 0 || Boolean(profile.baseContext && profile.baseContext.trim());
  el.contextBanner.classList.toggle("hidden", !hasContext);
  if (hasContext) {
    const label = el.contextBanner.querySelector("span");
    label.textContent = `Perfil "${profile.name}": contexto local carregado (${sessions.length} ${sessions.length === 1 ? "sessão" : "sessões"}).`;
  }
  el.btnExport.disabled = state.messages.length === 0;
}

function extractQuestionBlock(text) {
  const lines = text.split("\n");
  let prompt = "";
  const options = [];
  const bodyLines = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (/^PERGUNTA:\s*/i.test(trimmed)) {
      prompt = trimmed.replace(/^PERGUNTA:\s*/i, "").trim();
      continue;
    }
    if (/^OP[CÇ][AÃ]O:\s*/i.test(trimmed)) {
      const opt = trimmed.replace(/^OP[CÇ][AÃ]O:\s*/i, "").trim();
      if (opt) options.push(opt);
      continue;
    }
    bodyLines.push(rawLine);
  }

  return {
    body: bodyLines.join("\n").trim(),
    prompt,
    options,
  };
}

function renderMessages() {
  el.messages.innerHTML = "";
  const total = state.messages.length;
  state.messages.forEach((msg, index) => {
    if (msg.role === "system") return;
    const div = document.createElement("div");
    div.className = `msg ${msg.role === "user" ? "msg-user" : "msg-assistant"}`;
    if (msg.role === "assistant" && index === total - 1) {
      const parsed = extractQuestionBlock(msg.content);
      div.textContent = parsed.body || msg.content;
    } else {
      div.textContent = msg.content
        .replace(/^PERGUNTA:\s*/gim, "")
        .replace(/^OP[CÇ][AÃ]O:\s*/gim, "• ");
    }
    el.messages.appendChild(div);
  });
  el.messages.scrollTop = el.messages.scrollHeight;
  renderQuestionBox();
  updateUIState();
}

async function submitUserAnswer(answerText) {
  if (!answerText || state.isLoading) return;
  el.chatInput.value = "";
  state.messages.push({ role: "user", content: answerText });
  renderMessages();
  await callOpenRouter();
}

function renderQuestionBox() {
  const last = state.messages[state.messages.length - 1];
  el.qbOptions.innerHTML = "";
  if (!last || last.role !== "assistant" || state.isLoading) {
    el.questionBox.classList.add("hidden");
    return;
  }

  const parsed = extractQuestionBlock(last.content);
  if (!parsed.prompt && parsed.options.length === 0) {
    el.questionBox.classList.add("hidden");
    return;
  }

  el.qbPrompt.textContent = parsed.prompt || "Escolha uma opção ou responda abaixo:";
  for (const opt of parsed.options.slice(0, 6)) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "qb-option-btn";
    btn.textContent = opt;
    btn.addEventListener("click", () => submitUserAnswer(opt));
    el.qbOptions.appendChild(btn);
  }

  const otherBtn = document.createElement("button");
  otherBtn.type = "button";
  otherBtn.className = "qb-option-btn qb-option-other";
  otherBtn.textContent = "Outro (escrever minha resposta abaixo)";
  otherBtn.addEventListener("click", () => {
    el.chatInput.focus();
  });
  el.qbOptions.appendChild(otherBtn);

  el.questionBox.classList.remove("hidden");
}

async function callOpenRouter() {
  const apiKey = getApiKey();
  if (!apiKey) {
    el.settingsModal.showModal();
    return;
  }

  state.isLoading = true;
  el.btnSend.disabled = true;
  el.btnSend.textContent = "Pensando...";
  el.questionBox.classList.add("hidden");

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": window.location.origin,
        "X-Title": "introspect-me",
      },
      body: JSON.stringify({
        model: getModel(),
        messages: state.messages,
        temperature: 0.5,
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Erro ${response.status}: ${errText.slice(0, 200)}`);
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) throw new Error("Resposta vazia da OpenRouter.");

    state.messages.push({ role: "assistant", content: reply });
    if (reply.includes("SNAPSHOT_RESUMO") || reply.includes("MODO ")) {
      saveSessionSnapshot(state.messages.filter((m) => m.role !== "system"));
    }
    renderMessages();
  } catch (err) {
    state.messages.push({
      role: "assistant",
      content: `⚠️ Falha na chamada à OpenRouter: ${err.message}`,
    });
    renderMessages();
  } finally {
    state.isLoading = false;
    el.btnSend.disabled = false;
    el.btnSend.textContent = "Enviar";
  }
}

el.profileSelect.addEventListener("change", () => {
  setActiveProfileId(el.profileSelect.value);
});

el.btnNewProfile.addEventListener("click", () => {
  state.editingProfileId = null;
  el.profileModalTitle.textContent = "Novo Perfil";
  el.profileNameInput.value = "";
  el.profileContextInput.value = "";
  el.profileFileInput.value = "";
  el.btnDeleteProfile.classList.add("hidden");
  el.profileModal.showModal();
});

el.btnEditProfile.addEventListener("click", () => {
  const active = getActiveProfile();
  state.editingProfileId = active.id;
  el.profileModalTitle.textContent = `Editar Perfil — ${active.name}`;
  el.profileNameInput.value = active.name;
  el.profileContextInput.value = active.baseContext || "";
  el.profileFileInput.value = "";
  const profiles = loadProfiles();
  el.btnDeleteProfile.classList.toggle("hidden", profiles.length <= 1);
  el.profileModal.showModal();
});

el.btnCloseProfile.addEventListener("click", () => el.profileModal.close());

el.profileFileInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const text = await file.text();
  el.profileContextInput.value = text;
});

el.profileForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = el.profileNameInput.value.trim();
  if (!name) return;
  const baseContext = el.profileContextInput.value.trim();
  const profiles = loadProfiles();

  if (state.editingProfileId) {
    const target = profiles.find((p) => p.id === state.editingProfileId);
    if (target) {
      target.name = name;
      target.baseContext = baseContext;
      saveProfiles(profiles);
    }
  } else {
    const newId = `prof_${Date.now()}`;
    profiles.push({
      id: newId,
      name,
      baseContext,
      sessions: [],
    });
    saveProfiles(profiles);
    localStorage.setItem(STORAGE_KEYS.activeProfileId, newId);
  }

  el.profileModal.close();
  updateUIState();
});

el.btnDeleteProfile.addEventListener("click", () => {
  const profiles = loadProfiles();
  if (profiles.length <= 1 || !state.editingProfileId) return;
  const remaining = profiles.filter((p) => p.id !== state.editingProfileId);
  saveProfiles(remaining);
  localStorage.setItem(STORAGE_KEYS.activeProfileId, remaining[0].id);
  el.profileModal.close();
  updateUIState();
});

el.startForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!getApiKey()) {
    el.settingsModal.showModal();
    return;
  }

  const profile = getActiveProfile();
  const modeInput = document.querySelector('input[name="mode"]:checked');
  state.mode = modeInput ? modeInput.value : "completa";
  const pains = el.visiblePains.value.trim();
  const sessions = profile.sessions || [];

  const baseBlock = profile.baseContext
    ? `\n\nContexto base do perfil "${profile.name}":\n${profile.baseContext}`
    : "";
  const previousContext = sessions.length
    ? `\n\nContexto da última sessão (${sessions[0].date}):\n${sessions[0].messages
        .slice(-2)
        .map((m) => `${m.role}: ${m.content}`)
        .join("\n")}`
    : "";

  state.messages = [
    { role: "system", content: SYSTEM_PROMPT + baseBlock + previousContext },
    {
      role: "user",
      content: `Perfil: ${profile.name}\nModo escolhido: ${state.mode}.\nMinhas DORES VISÍVEIS hoje: ${pains}`,
    },
  ];

  el.sessionBadge.textContent = `${profile.name} · Modo: ${state.mode}`;
  el.setupView.classList.add("hidden");
  el.chatView.classList.remove("hidden");
  renderMessages();
  await callOpenRouter();
});

el.chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = el.chatInput.value.trim();
  await submitUserAnswer(text);
});

el.chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    el.chatForm.requestSubmit();
  }
});

el.btnNewSession.addEventListener("click", () => {
  if (state.messages.length > 2) {
    saveSessionSnapshot(state.messages.filter((m) => m.role !== "system"));
  }
  state.messages = [];
  el.chatView.classList.add("hidden");
  el.setupView.classList.remove("hidden");
  updateUIState();
});

el.btnSettings.addEventListener("click", () => {
  el.apiKeyInput.value = getApiKey();
  const currentModel = getModel();
  const optionExists = Array.from(el.modelSelect.options).some((o) => o.value === currentModel);
  if (optionExists) {
    el.modelSelect.value = currentModel;
    el.customModelGroup.classList.add("hidden");
  } else {
    el.modelSelect.value = "custom";
    el.customModelInput.value = currentModel;
    el.customModelGroup.classList.remove("hidden");
  }
  el.settingsModal.showModal();
});

el.btnCloseSettings.addEventListener("click", () => el.settingsModal.close());

el.modelSelect.addEventListener("change", () => {
  el.customModelGroup.classList.toggle("hidden", el.modelSelect.value !== "custom");
});

el.settingsForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const key = el.apiKeyInput.value.trim();
  const model =
    el.modelSelect.value === "custom" ? el.customModelInput.value.trim() : el.modelSelect.value;
  if (key) localStorage.setItem(STORAGE_KEYS.apiKey, key);
  if (model) localStorage.setItem(STORAGE_KEYS.model, model);
  el.settingsModal.close();
  updateUIState();
});

el.btnClearKey.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEYS.apiKey);
  el.apiKeyInput.value = "";
  updateUIState();
});

el.btnClearContext.addEventListener("click", () => {
  const profiles = loadProfiles();
  const active = getActiveProfile();
  const target = profiles.find((p) => p.id === active.id);
  if (target) {
    target.sessions = [];
    target.baseContext = "";
    saveProfiles(profiles);
  }
  updateUIState();
});

el.btnExport.addEventListener("click", () => {
  const profile = getActiveProfile();
  const md = state.messages
    .filter((m) => m.role !== "system")
    .map((m) => `### ${m.role === "user" ? profile.name : "introspect-me"}\n\n${m.content}`)
    .join("\n\n---\n\n");
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `introspect-me-${profile.name.toLowerCase().replace(/\s+/g, "-")}-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
  URL.revokeObjectURL(url);
});

el.btnHistory.addEventListener("click", () => {
  const profile = getActiveProfile();
  const sessions = profile.sessions || [];
  el.historyList.innerHTML = sessions.length
    ? ""
    : `<p class='modal-desc'>Nenhuma sessão salva ainda para o perfil <strong>${profile.name}</strong>.</p>`;

  for (const s of sessions) {
    const item = document.createElement("div");
    item.className = "history-item";
    const info = document.createElement("div");
    info.innerHTML = `<strong>Modo: ${s.mode}</strong><small>${s.date} · ${s.messages.length} mensagens</small>`;
    const loadBtn = document.createElement("button");
    loadBtn.type = "button";
    loadBtn.className = "btn btn-outline btn-sm";
    loadBtn.textContent = "Abrir";
    loadBtn.addEventListener("click", () => {
      state.mode = s.mode;
      state.messages = [{ role: "system", content: SYSTEM_PROMPT }, ...s.messages];
      el.sessionBadge.textContent = `${profile.name} · Modo: ${s.mode} (Histórico)`;
      el.setupView.classList.add("hidden");
      el.chatView.classList.remove("hidden");
      el.historyModal.close();
      renderMessages();
    });
    item.append(info, loadBtn);
    el.historyList.appendChild(item);
  }
  el.historyModal.showModal();
});

el.btnCloseHistory.addEventListener("click", () => el.historyModal.close());

updateUIState();
