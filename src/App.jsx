import { useEffect, useMemo, useState } from "react";
import { parseCfoMembers } from "./parsers/cfoMembers.js";
import { parseGratifications } from "./parsers/gratifications.js";
import { calculateExpulsionCandidates } from "./rules/expulsionRules.js";
import { fetchCfoMembersBbcode, getUsernameFromForum } from "./services/forum.js";
import { inspectHabboUser, inspectHabboUsersInBatches } from "./services/habbo.js";
import { generateExpulsionRequest } from "./services/requestGenerator.js";
import { formatLastAccess } from "./utils/dates.js";

const SAMPLE_GRATIFICATIONS = `Listagem de Gratificações - Atualizado em 10/07/2026, 08:31:47

1. :Guest | Tenente | Medalhas Efetivas: 25 | Medalhas Temporárias: 0 | Salário: 7c
2. Letyz | Coordenador-Geral | Medalhas Efetivas: 25 | Medalhas Temporárias: 0 | Salário: 9c
3. Crowfly, | Aspirante a Oficial | Medalhas Efetivas: 15 | Medalhas Temporárias: 45 | Salário: 8c`;

function applyTheme(theme) {
  const isDarkTheme = theme === "dark";

  document.body.classList.toggle("theme-dark", isDarkTheme);
}

function getInitialTheme() {
  const storedTheme = localStorage.getItem("cfo-conselho-theme");

  if (storedTheme) return storedTheme;

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function Header({ theme, username, onToggleTheme }) {
  const displayName = username || "Visitante";

  return (
    <header className="topbar">
      <a className="brand" href="#cfo-conselho-root" aria-label="Centro de Formação de Oficiais">
        <img
          className="brand-mark"
          src="https://i.imgur.com/7Q1KoaM.png"
          alt="Brasão do Centro de Formação de Oficiais"
        />
        <span className="brand-copy">
          <span className="brand-line">
            <span className="brand-word">CENTRO</span>
            <span className="brand-link">de</span>
            <span className="brand-word">FORMAÇÃO</span>
          </span>
          <span className="brand-line brand-line-bottom">
            <span className="brand-link">de</span>
            <span className="brand-display">OFICIAIS</span>
          </span>
        </span>
      </a>

      <nav className="nav-actions" aria-label="Navegação principal">
        <span className="nav-chip active">Fiscalização de Listagem</span>
        <span className="nav-divider" aria-hidden="true" />
        <span className="nav-chip muted">Conselho CFO</span>
      </nav>

      <button
        className="theme-toggle"
        type="button"
        aria-label="Alternar modo escuro"
        aria-pressed={theme === "dark"}
        onClick={onToggleTheme}
      >
        <span aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span>
      </button>

      <div className="profile-card" aria-label="Usuário atual">
        <span className="profile-copy">
          <strong>{displayName}</strong>
          <small>CONSELHEIRO</small>
        </span>
        <img
          className="profile-avatar"
          src={`https://www.habbo.com.br/habbo-imaging/avatarimage?user=${encodeURIComponent(displayName)}&direction=3&head_direction=3&gesture=sml&size=m&headonly=1`}
          alt="Avatar do usuário logado"
        />
      </div>
    </header>
  );
}

function StatCard({ label, value }) {
  return (
    <article className="stat-card">
      <strong>{value}</strong>
      <span>{label}</span>
    </article>
  );
}

function ProcessingStatus({ habboStatus, membersCount }) {
  const statusValues = Object.values(habboStatus);
  const doneCount = statusValues.filter((status) => status.status === "done").length;
  const pendingCount = statusValues.filter((status) => status.status === "pending").length;
  const loadingCount = statusValues.filter((status) => status.status === "loading").length;

  return (
    <section className="status-grid" aria-live="polite">
      <StatCard label="Membros CFO" value={membersCount} />
      <StatCard label="Habbo OK" value={doneCount} />
      <StatCard label="Processando" value={loadingCount} />
      <StatCard label="Pendentes" value={pendingCount} />
    </section>
  );
}

function ResultPanel({ title, reasonKey, candidates }) {
  const filteredCandidates = candidates.filter((candidate) =>
    candidate.reasons.some((reason) => reason.key === reasonKey),
  );

  return (
    <article className="result-panel">
      <header>
        <h3>{title}</h3>
        <span>{filteredCandidates.length}</span>
      </header>
      {filteredCandidates.length === 0 ? (
        <p className="empty-state">Nenhum candidato nesta regra.</p>
      ) : (
        <ul className="compact-list">
          {filteredCandidates.map((candidate) => (
            <li key={`${reasonKey}-${candidate.nickKey}`}>{candidate.nick}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

function CandidateRow({ candidate, review, onReviewChange, onRemove, onRestore, onRetry }) {
  const habbo = candidate.habbo;
  const isPending = habbo?.status === "pending";
  const reasonText = candidate.reasons.map((reason) => reason.label).join(" / ");

  return (
    <article className={`candidate-card ${candidate.removed ? "removed" : ""}`}>
      <div>
        <h3>{candidate.nick}</h3>
        <p>{reasonText}</p>
        <div className="candidate-meta">
          <span>{candidate.member.cfoRole}</span>
          <span>Patente/Cargo: {candidate.gratification?.rank || "Não consta"}</span>
          <span>Último login: {formatLastAccess(habbo?.profile?.lastAccessTime)}</span>
          <span>Grupo CFO: {habbo?.isInAcademyGroup ? "Sim" : "Não"}</span>
          {candidate.member.license.active && <span>Licença vigente até {candidate.member.license.endDate}</span>}
          {candidate.member.license.expired && <span>Licença vencida em {candidate.member.license.endDate}</span>}
          {isPending && <span className="danger-text">API pendente: {habbo.error}</span>}
        </div>

        <div className="review-fields">
          <label className="review-check">
            <input
              type="checkbox"
              checked={review.confirmed}
              disabled={candidate.removed}
              onChange={(event) => onReviewChange(candidate.nickKey, { confirmed: event.target.checked })}
            />
            Confirmado para o requerimento
          </label>
          <label>
            Observação manual
            <textarea
              value={review.note}
              disabled={candidate.removed}
              rows={2}
              placeholder="Ex: conferido pelo Conselheiro."
              onChange={(event) => onReviewChange(candidate.nickKey, { note: event.target.value })}
            />
          </label>
          <label>
            Print/prova
            <input
              type="text"
              value={review.proof}
              disabled={candidate.removed}
              placeholder="Link ou descrição do print"
              onChange={(event) => onReviewChange(candidate.nickKey, { proof: event.target.value })}
            />
          </label>
        </div>
      </div>
      <div className="candidate-actions">
        {isPending && (
          <button type="button" onClick={() => onRetry(candidate)}>
            Tentar novamente
          </button>
        )}
        {candidate.removed ? (
          <button type="button" onClick={() => onRestore(candidate.nickKey)}>
            Restaurar
          </button>
        ) : (
          <button type="button" className="danger-button" onClick={() => onRemove(candidate.nickKey)}>
            Remover do requerimento
          </button>
        )}
      </div>
    </article>
  );
}

export function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [username, setUsername] = useState(null);
  const [gratificationsText, setGratificationsText] = useState("");
  const [statusMessage, setStatusMessage] = useState("Aguardando fiscalização");
  const [isProcessing, setIsProcessing] = useState(false);
  const [gratifications, setGratifications] = useState([]);
  const [members, setMembers] = useState([]);
  const [habboStatus, setHabboStatus] = useState({});
  const [parsingWarnings, setParsingWarnings] = useState([]);
  const [removedNickKeys, setRemovedNickKeys] = useState(new Set());
  const [candidateReviews, setCandidateReviews] = useState({});
  const [generatedRequest, setGeneratedRequest] = useState("");

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem("cfo-conselho-theme", theme);
  }, [theme]);

  useEffect(() => {
    getUsernameFromForum().then(setUsername);
  }, []);

  const candidates = useMemo(() => {
    const calculatedCandidates = calculateExpulsionCandidates({ members, gratifications, habboResults: habboStatus });

    return calculatedCandidates.map((candidate) => ({
      ...candidate,
      removed: removedNickKeys.has(candidate.nickKey),
      confirmed: candidateReviews[candidate.nickKey]?.confirmed === true,
      note: candidateReviews[candidate.nickKey]?.note || "",
      proof: candidateReviews[candidate.nickKey]?.proof || "",
    }));
  }, [candidateReviews, gratifications, habboStatus, members, removedNickKeys]);

  const finalCandidatesCount = candidates.filter((candidate) => candidate.confirmed && !candidate.removed).length;

  function toggleTheme() {
    setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
  }

  function updateHabboStatus(nickKey, status) {
    setHabboStatus((currentStatus) => ({
      ...currentStatus,
      [nickKey]: status,
    }));
  }

  async function runInspection() {
    setIsProcessing(true);
    setGeneratedRequest("");
    setRemovedNickKeys(new Set());
    setCandidateReviews({});
    setStatusMessage("Interpretando listagem de gratificações...");

    try {
      const parsedGratifications = parseGratifications(gratificationsText);
      setGratifications(parsedGratifications);

      setStatusMessage("Buscando listagem de membros CFO no fórum...");
      const bbcode = await fetchCfoMembersBbcode();
      const parsedMembers = parseCfoMembers(bbcode);

      setMembers(parsedMembers.members);
      setParsingWarnings(parsedMembers.parsingWarnings);
      setHabboStatus({});

      setStatusMessage("Consultando API Habbo em lotes de 1 usuário por segundo...");
      const habboResults = await inspectHabboUsersInBatches(parsedMembers.members, updateHabboStatus);

      setHabboStatus(habboResults);
      setStatusMessage("Fiscalização concluída. Revise a lista final antes de gerar o requerimento.");
    } catch (error) {
      setStatusMessage(error.message);
    } finally {
      setIsProcessing(false);
    }
  }

  async function retryCandidate(candidate) {
    updateHabboStatus(candidate.nickKey, { status: "loading", error: null });

    try {
      const result = await inspectHabboUser(candidate.nick);
      updateHabboStatus(candidate.nickKey, result);
    } catch (error) {
      updateHabboStatus(candidate.nickKey, {
        status: "pending",
        profile: null,
        groups: [],
        isInAcademyGroup: false,
        error: error.message,
      });
    }
  }

  function removeCandidate(nickKey) {
    setRemovedNickKeys((currentNickKeys) => new Set([...currentNickKeys, nickKey]));
  }

  function restoreCandidate(nickKey) {
    setRemovedNickKeys((currentNickKeys) => {
      const nextNickKeys = new Set(currentNickKeys);
      nextNickKeys.delete(nickKey);
      return nextNickKeys;
    });
  }

  function updateCandidateReview(nickKey, patch) {
    setCandidateReviews((currentReviews) => ({
      ...currentReviews,
      [nickKey]: {
        confirmed: false,
        note: "",
        proof: "",
        ...currentReviews[nickKey],
        ...patch,
      },
    }));
  }

  function generateRequest() {
    setGeneratedRequest(generateExpulsionRequest(candidates));
  }

  async function copyRequest() {
    await navigator.clipboard.writeText(generatedRequest);
    setStatusMessage("BBCode copiado para a área de transferência.");
  }

  return (
    <div className="page-shell">
      <Header theme={theme} username={username} onToggleTheme={toggleTheme} />

      <main className="app-card">
        <section className="hero-panel">
          <p className="eyebrow">Conselho CFO</p>
          <h1>Fiscalização de Listagem</h1>
          <p>Compare membros do CFO, gratificações e dados públicos do Habbo para montar o requerimento de expulsão.</p>
        </section>

        <section className="workspace">
          <aside className="input-panel">
            <div className="panel-heading">
              <span className="panel-kicker">Entrada</span>
              <h2>Gratificações</h2>
            </div>
            <textarea
              value={gratificationsText}
              onChange={(event) => setGratificationsText(event.target.value)}
              placeholder={SAMPLE_GRATIFICATIONS}
              rows={18}
            />
            <div className="button-row">
              <button type="button" onClick={runInspection} disabled={isProcessing || !gratificationsText.trim()}>
                {isProcessing ? "Fiscalizando..." : "Fiscalizar"}
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => setGratificationsText(SAMPLE_GRATIFICATIONS)}
              >
                Usar exemplo
              </button>
            </div>
            <p className="status-message">{statusMessage}</p>
          </aside>

          <section className="results-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Processamento</p>
                <h2>Resultado</h2>
              </div>
              <span className="status-pill">
                {finalCandidatesCount} confirmados
              </span>
            </div>

            <ProcessingStatus habboStatus={habboStatus} membersCount={members.length} />

            {parsingWarnings.length > 0 && (
              <div className="warning-box">
                {parsingWarnings.map((warning) => (
                  <p key={warning}>{warning}</p>
                ))}
              </div>
            )}

            <div className="result-grid">
              <ResultPanel title="Fora das gratificações" reasonKey="notInGratifications" candidates={candidates} />
              <ResultPanel title="5d off+ sem licença" reasonKey="offlineWithoutLicense" candidates={candidates} />
              <ResultPanel title="Licença vencida" reasonKey="expiredLicense" candidates={candidates} />
              <ResultPanel title="Fora do Oficialato" reasonKey="notOfficial" candidates={candidates} />
            </div>

            <section className="final-list">
              <header>
                <div>
                  <p className="eyebrow">Requerimento</p>
                  <h2>Lista final de expulsão</h2>
                </div>
                <button type="button" onClick={generateRequest} disabled={finalCandidatesCount === 0}>
                  Gerar BBCode
                </button>
              </header>

              {candidates.length === 0 ? (
                <p className="empty-state">Nenhum candidato calculado ainda.</p>
              ) : (
                <div className="candidate-list">
                  {candidates.map((candidate) => (
                    <CandidateRow
                      key={candidate.nickKey}
                      candidate={candidate}
                      review={candidateReviews[candidate.nickKey] || { confirmed: false, note: "", proof: "" }}
                      onReviewChange={updateCandidateReview}
                      onRemove={removeCandidate}
                      onRestore={restoreCandidate}
                      onRetry={retryCandidate}
                    />
                  ))}
                </div>
              )}
            </section>

            {generatedRequest && (
              <section className="generated-card">
                <header>
                  <h2>BBCode gerado</h2>
                  <button type="button" onClick={copyRequest}>
                    Copiar
                  </button>
                </header>
                <textarea value={generatedRequest} readOnly rows={16} />
              </section>
            )}
          </section>
        </section>
      </main>

      <footer className="page-footer">
        <span>© 2026 DIREITOS RESERVADOS À SUBCOMPANHIA</span>
        <span>DESENVOLVIDO POR Goufix</span>
      </footer>
    </div>
  );
}
