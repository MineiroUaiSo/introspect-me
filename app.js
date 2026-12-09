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

REGRAS ESTRITAS DE FORMATO DA ENTREVISTA (QUESTIONÁRIO):
- Faça EXATAMENTE 1 PERGUNTA POR TURNO. Nunca envie 2 ou mais perguntas na mesma resposta.
- Se detectar contradição, evasão ou ponto crítico, faça mais rodadas de 1 pergunta naquela mesma frente até esgotar o nó.
- Durante toda a entrevista (antes do relatório final), responda ESTRITAMENTE neste formato:
FRENTE: <Nome da frente atual, ex: Frente 1/8 — Dores Visíveis & Gatilho>
ANALISE: <1 a 2 frases diretas, sem filtro, separando fato de narrativa sobre o que o usuário acabou de responder>
TIPO: <UNICA ou MULTIPLA>
PERGUNTA: <A única pergunta objetiva deste turno>
OPÇÃO: <opção 1>
OPÇÃO: <opção 2>
OPÇÃO: <opção 3>
OPÇÃO: <opção 4>
- NÃO inclua opção "Outro" na lista, pois a interface já exibe a opção "Outro" automaticamente em todas as perguntas.

BASE TEÓRICA OBRIGATÓRIA NA ANÁLISE FINAL:
1. COM-B (Michie): Diagnostique se a trava é Capability (sono/energia/método), Opportunity (ambiente/apoio) ou Motivation (fuga/medo).
2. Demanda-Controle-Suporte (Karasek) + Carga Cognitiva (Sweller): Se sono < 6h ou energia <= 5/10, imponha teto de blocos curtos e rotina bimodal (Dia Bom vs Piso Mínimo).
3. Planning Fallacy (Kahneman) + TCC (Beck): Aplique desconto realista de 30-50% em estimativas otimistas e quebre pensamento tudo-ou-nada.
4. Matriz de Liquidez (Runway = Reserva / Custo Fixo): Se Runway < 2 meses ou houver dívida rotativa, vete apostas de retorno lento.
5. WOOP / Implementation Intentions (Oettingen/Gollwitzer) + Process Goals (Zimmerman).

RELATÓRIO FINAL (somente quando concluir as frentes necessárias):
Comece a mensagem com "RELATORIO_FINAL:" e entregue:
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
  currentQuestion: null,
  selectedOptions: new Set(),
  otherSelected: false,
};

const el = {
  setupView: document.getElementById("setupView"),
  quizView: document.getElementById("quizView"),
  reportView: document.getElementById("reportView"),
  startForm: document.getElementById("startForm"),
  profileSelect: document.getElementById("profileSelect"),
  btnNewProfile: document.getElementById("btnNewProfile"),
  btnEditProfile: document.getElementById("btnEditProfile"),
  visiblePains: document.getElementById("visiblePains"),
  contextBanner: document.getElementById("contextBanner"),
  btnClearContext: document.getElementById("btnClearContext"),
  keyWarning: document.getElementById("keyWarning"),
  sessionBadge: document.getElementById("sessionBadge"),
  btnTranscript: document.getElementById("btnTranscript"),
  btnNewSession: document.getElementById("btnNewSession"),
  quizLoading: document.getElementById("quizLoading"),
  quizLoadingText: document.getElementById("quizLoadingText"),
  quizBody: document.getElementById("quizBody"),
  quizFront: document.getElementById("quizFront"),
  quizAnalysis: document.getElementById("quizAnalysis"),
  quizPrompt: document.getElementById("quizPrompt"),
  quizOptions: document.getElementById("quizOptions"),
  otherBox: document.getElementById("otherBox"),
  otherInput: document.getElementById("otherInput"),
  quizHint: document.getElementById("quizHint"),
  btnNextQuestion: document.getElementById("btnNextQuestion"),
  reportBadge: document.getElementById("reportBadge"),
  reportContent: document.getElementById("reportContent"),
  btnReportTranscript: document.getElementById("btnReportTranscript"),
  btnReportExport: document.getElementById("btnReportExport"),
  btnReportNew: document.getElementById("btnReportNew"),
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
  transcriptModal: document.getElementById("transcriptModal"),
  btnCloseTranscript: document.getElementById("btnCloseTranscript"),
  transcriptList: document.getElementById("transcriptList"),
};

function loadProfiles() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.profiles);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback para perfil padrão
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

function parseAssistantReply(text) {
  const isFinalReport =
    /^RELATORIO_FINAL:/im.test(text) ||
    text.includes("## SNAPSHOT_RESUMO") ||
    (!/PERGUNTA:/i.test(text) && !/OP[CÇ][AÃ]O:/i.test(text) && text.length > 900);

  if (isFinalReport) {
    return {
      isReport: true,
      reportText: text.replace(/^RELATORIO_FINAL:\s*/i, "").trim(),
    };
  }

  let front = "";
  let analysis = "";
  let isMulti = false;
  let prompt = "";
  const options = [];
  const fallbackLines = [];

  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (/^FRENTE:\s*/i.test(line)) {
      front = line.replace(/^FRENTE:\s*/i, "").trim();
    } else if (/^AN[AÁ]LISE:\s*/i.test(line)) {
      analysis = line.replace(/^AN[AÁ]LISE:\s*/i, "").trim();
    } else if (/^TIPO:\s*/i.test(line)) {
      isMulti = /M[UÚ]LTIPLA/i.test(line);
    } else if (/^PERGUNTA:\s*/i.test(line)) {
      prompt = line.replace(/^PERGUNTA:\s*/i, "").trim();
    } else if (/^OP[CÇ][AÃ]O:\s*/i.test(line)) {
      const opt = line.replace(/^OP[CÇ][AÃ]O:\s*/i, "").trim();
      if (opt && !/^outro\b/i.test(opt)) options.push(opt);
    } else if (line) {
      fallbackLines.push(line);
    }
  }

  if (!prompt) {
    const questionLine = fallbackLines.find((l) => l.endsWith("?"));
    prompt = questionLine || "Responda abaixo para continuar:";
    if (!analysis && fallbackLines.length > 0) {
      analysis = fallbackLines.filter((l) => l !== questionLine).join(" ");
    }
  }

  return {
    isReport: false,
    front: front || "Investigação em andamento",
    analysis,
    isMulti,
    prompt,
    options,
  };
}

function updateNextButtonState() {
  const hasSelection = state.selectedOptions.size > 0;
  const hasOtherText = state.otherSelected && el.otherInput.value.trim().length > 0;
  const canProceed = hasSelection || hasOtherText;
  el.btnNextQuestion.disabled = !canProceed || state.isLoading;
}

function renderQuestionCard(parsed) {
  state.currentQuestion = parsed;
  state.selectedOptions.clear();
  state.otherSelected = false;
  el.otherInput.value = "";
  el.otherBox.classList.add("hidden");

  el.quizFront.textContent = parsed.front;
  if (parsed.analysis) {
    el.quizAnalysis.textContent = parsed.analysis;
    el.quizAnalysis.classList.remove("hidden");
  } else {
    el.quizAnalysis.classList.add("hidden");
  }
  el.quizPrompt.textContent = parsed.prompt;
  el.quizHint.textContent = parsed.isMulti
    ? "Você pode marcar uma ou mais opções (e complementar em Outro)"
    : "Selecione uma opção (ou Outro para responder com suas palavras)";

  el.quizOptions.innerHTML = "";

  const makeOptionButton = (labelText, isOther = false) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `quiz-option${isOther ? " quiz-option-other" : ""}`;

    const marker = document.createElement("span");
    marker.className = `quiz-marker${parsed.isMulti ? " multi" : ""}`;
    marker.textContent = "";

    const label = document.createElement("span");
    label.textContent = labelText;

    btn.append(marker, label);

    btn.addEventListener("click", () => {
      if (isOther) {
        if (!parsed.isMulti) {
          state.selectedOptions.clear();
          el.quizOptions.querySelectorAll(".quiz-option").forEach((b) => {
            if (b !== btn) {
              b.classList.remove("selected");
              b.querySelector(".quiz-marker").textContent = "";
            }
          });
        }
        state.otherSelected = !state.otherSelected;
        btn.classList.toggle("selected", state.otherSelected);
        marker.textContent = state.otherSelected ? "✓" : "";
        el.otherBox.classList.toggle("hidden", !state.otherSelected);
        if (state.otherSelected) el.otherInput.focus();
      } else {
        if (!parsed.isMulti) {
          state.selectedOptions.clear();
          state.otherSelected = false;
          el.otherBox.classList.add("hidden");
          el.quizOptions.querySelectorAll(".quiz-option").forEach((b) => {
            b.classList.remove("selected");
            b.querySelector(".quiz-marker").textContent = "";
          });
          state.selectedOptions.add(labelText);
          btn.classList.add("selected");
          marker.textContent = "✓";
        } else {
          if (state.selectedOptions.has(labelText)) {
            state.selectedOptions.delete(labelText);
            btn.classList.remove("selected");
            marker.textContent = "";
          } else {
            state.selectedOptions.add(labelText);
            btn.classList.add("selected");
            marker.textContent = "✓";
          }
        }
      }
      updateNextButtonState();
    });

    return btn;
  };

  for (const opt of parsed.options.slice(0, 6)) {
    el.quizOptions.appendChild(makeOptionButton(opt, false));
  }
  el.quizOptions.appendChild(makeOptionButton("Outro (especificar / escrever minha resposta)", true));

  if (parsed.options.length === 0) {
    const otherBtn = el.quizOptions.querySelector(".quiz-option-other");
    otherBtn.click();
  }

  updateNextButtonState();
}

function showLoading(isLoading, customText = "Analisando sua resposta e preparando a próxima pergunta...") {
  state.isLoading = isLoading;
  el.quizLoadingText.textContent = customText;
  el.quizLoading.classList.toggle("hidden", !isLoading);
  el.quizBody.classList.toggle("hidden", isLoading);
  updateNextButtonState();
}

function showReport(reportText) {
  const profile = getActiveProfile();
  el.reportBadge.textContent = `${profile.name} · Plano Final (${state.mode})`;
  el.reportContent.textContent = reportText;
  el.quizView.classList.add("hidden");
  el.reportView.classList.remove("hidden");
  updateUIState();
}

async function callOpenRouter() {
  const apiKey = getApiKey();
  if (!apiKey) {
    el.settingsModal.showModal();
    return;
  }

  showLoading(true);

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
        temperature: 0.45,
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
    const parsed = parseAssistantReply(reply);

    if (parsed.isReport) {
      saveSessionSnapshot(state.messages.filter((m) => m.role !== "system"));
      showReport(parsed.reportText);
    } else {
      renderQuestionCard(parsed);
    }
  } catch (err) {
    renderQuestionCard({
      isReport: false,
      front: "Erro de conexão",
      analysis: `⚠️ Falha na chamada à OpenRouter: ${err.message}`,
      isMulti: false,
      prompt: "Deseja tentar novamente ou ajustar a chave/modelo?",
      options: ["Tentar reenviar agora"],
    });
  } finally {
    showLoading(false);
    updateUIState();
  }
}

async function submitCurrentAnswer() {
  if (state.isLoading) return;
  const parts = Array.from(state.selectedOptions);
  const otherText = state.otherSelected ? el.otherInput.value.trim() : "";
  if (otherText) parts.push(otherText);
  const answerText = parts.join(" | ");
  if (!answerText) return;

  if (answerText === "Tentar reenviar agora" && state.messages[state.messages.length - 1]?.role === "user") {
    await callOpenRouter();
    return;
  }

  state.messages.push({ role: "user", content: answerText });
  await callOpenRouter();
}

el.btnNextQuestion.addEventListener("click", submitCurrentAnswer);

el.otherInput.addEventListener("input", updateNextButtonState);
el.otherInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    if (!el.btnNextQuestion.disabled) submitCurrentAnswer();
  }
});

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
  el.profileContextInput.value = await file.text();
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
  el.reportView.classList.add("hidden");
  el.quizView.classList.remove("hidden");
  await callOpenRouter();
});

function resetToSetup() {
  if (state.messages.length > 2) {
    const last = state.messages[state.messages.length - 1];
    const alreadySaved = last?.role === "assistant" && parseAssistantReply(last.content).isReport;
    if (!alreadySaved) {
      saveSessionSnapshot(state.messages.filter((m) => m.role !== "system"));
    }
  }
  state.messages = [];
  el.quizView.classList.add("hidden");
  el.reportView.classList.add("hidden");
  el.setupView.classList.remove("hidden");
  updateUIState();
}

el.btnNewSession.addEventListener("click", resetToSetup);
el.btnReportNew.addEventListener("click", resetToSetup);

function openTranscriptModal() {
  const profile = getActiveProfile();
  el.transcriptList.innerHTML = "";
  for (const m of state.messages) {
    if (m.role === "system") continue;
    const item = document.createElement("div");
    item.className = "transcript-item";
    const author = document.createElement("strong");
    author.textContent = m.role === "user" ? profile.name.toUpperCase() : "INTROSPECT-ME";
    const body = document.createElement("div");
    body.textContent = m.content;
    item.append(author, body);
    el.transcriptList.appendChild(item);
  }
  el.transcriptModal.showModal();
}

el.btnTranscript.addEventListener("click", openTranscriptModal);
el.btnReportTranscript.addEventListener("click", openTranscriptModal);
el.btnCloseTranscript.addEventListener("click", () => el.transcriptModal.close());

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

function exportMarkdown() {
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
}

el.btnExport.addEventListener("click", exportMarkdown);
el.btnReportExport.addEventListener("click", exportMarkdown);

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
      el.historyModal.close();
      el.setupView.classList.add("hidden");
      const last = state.messages[state.messages.length - 1];
      const parsed = last?.role === "assistant" ? parseAssistantReply(last.content) : null;
      if (parsed?.isReport) {
        showReport(parsed.reportText);
      } else if (parsed) {
        el.sessionBadge.textContent = `${profile.name} · Modo: ${s.mode} (Histórico)`;
        el.reportView.classList.add("hidden");
        el.quizView.classList.remove("hidden");
        renderQuestionCard(parsed);
      }
      updateUIState();
    });
    item.append(info, loadBtn);
    el.historyList.appendChild(item);
  }
  el.historyModal.showModal();
});

el.btnCloseHistory.addEventListener("click", () => el.historyModal.close());

updateUIState();
