import { useEffect, useMemo, useState } from "react";
import { parseCfoMembers } from "./parsers/cfoMembers.js";
import { parseGratifications } from "./parsers/gratifications.js";
import { calculateBadgeRemovalCandidates, calculateExpulsionCandidates } from "./rules/expulsionRules.js";
import { fetchCfoMembersBbcode, getUsernameFromForum, postForumReply } from "./services/forum.js";
import { fetchHabboRequiredGroups, getGroupMemberKeySet, inspectHabboUser, inspectHabboUsersInBatches } from "./services/habbo.js";
import { ACADEMY_GROUP_ID, CFO_BADGE_EXCEPTION_GROUP_IDS } from "./constants/ranks.js";
import { generateExpulsionRequest } from "./services/requestGenerator.js";
import { formatLastAccess } from "./utils/dates.js";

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

function BadgeRemovalPanel({ candidates }) {
  return (
    <section className="final-list badge-removal-list">
      <header>
        <div>
          <p className="eyebrow">Emblema CFO</p>
          <h2>Remover do emblema</h2>
        </div>
        <span className="status-pill">{candidates.length} encontrados</span>
      </header>

      {candidates.length === 0 ? (
        <p className="empty-state">Nenhum membro fora da listagem precisa ser removido do emblema.</p>
      ) : (
        <ul className="badge-removal-grid">
          {candidates.map((candidate) => (
            <li key={candidate.nickKey}>{candidate.nick}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

function CandidateRow({ candidate, review, onReviewChange, onRemove, onRestore, onRetry }) {
  const [isExpanded, setIsExpanded] = useState(!review.confirmed);
  const habbo = candidate.habbo;
  const isPending = habbo?.status === "pending";
  const reasonText = candidate.reasons.map((reason) => reason.label).join(" / ");

  if ((review.confirmed || candidate.removed) && !isExpanded) {
    return (
      <button
        type="button"
        className={`candidate-card candidate-card-compact ${candidate.removed ? "removed" : ""}`}
        onClick={() => setIsExpanded(true)}
      >
        <span>
          <strong>{candidate.nick}</strong>
          <small>{reasonText}</small>
        </span>
        <span className={candidate.removed ? "removed-pill" : "confirmed-pill"}>
          {candidate.removed ? "Removido" : "Confirmado"}
        </span>
      </button>
    );
  }

  function confirmCandidate() {
    onReviewChange(candidate.nickKey, { confirmed: true });
    setIsExpanded(false);
  }

  function unconfirmCandidate() {
    onReviewChange(candidate.nickKey, { confirmed: false });
  }

  function removeAndMinimize() {
    onRemove(candidate.nickKey);
    setIsExpanded(false);
  }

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
          <div className="review-actions">
            <button type="button" disabled={candidate.removed} onClick={confirmCandidate}>
              {review.confirmed ? "Salvar e minimizar" : "Confirmar"}
            </button>
            {review.confirmed && (
              <button type="button" className="secondary-button" disabled={candidate.removed} onClick={unconfirmCandidate}>
                Remover confirmação
              </button>
            )}
          </div>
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
          <button type="button" className="danger-button" onClick={removeAndMinimize}>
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
  const [isPostingForum, setIsPostingForum] = useState(false);
  const [academyMemberKeys, setAcademyMemberKeys] = useState(new Set());
  const [badgeRemovalCandidates, setBadgeRemovalCandidates] = useState([]);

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
    setBadgeRemovalCandidates([]);
    setAcademyMemberKeys(new Set());
    setStatusMessage("Buscando membros dos emblemas no Habbo...");

    try {
      const requiredGroups = await fetchHabboRequiredGroups();
      const currentAcademyMembers = requiredGroups[ACADEMY_GROUP_ID] || [];
      const currentExceptionMembers = CFO_BADGE_EXCEPTION_GROUP_IDS.map((groupId) => requiredGroups[groupId] || []);
      const currentAcademyMemberKeys = getGroupMemberKeySet(currentAcademyMembers);

      setAcademyMemberKeys(currentAcademyMemberKeys);

      setStatusMessage("Interpretando listagem de gratificações...");
      const parsedGratifications = parseGratifications(gratificationsText);
      setGratifications(parsedGratifications);

      setStatusMessage("Buscando listagem de membros CFO no fórum...");
      const bbcode = await fetchCfoMembersBbcode();
      const parsedMembers = parseCfoMembers(bbcode);

      setMembers(parsedMembers.members);
      setParsingWarnings(parsedMembers.parsingWarnings);
      setHabboStatus({});
      setBadgeRemovalCandidates(calculateBadgeRemovalCandidates({
        members: parsedMembers.members,
        academyGroupMembers: currentAcademyMembers,
        exceptionGroupMembers: currentExceptionMembers,
      }));

      setStatusMessage("Consultando perfis Habbo em lotes de 1 usuário por segundo...");
      const habboResults = await inspectHabboUsersInBatches(
        parsedMembers.members,
        updateHabboStatus,
        currentAcademyMemberKeys,
      );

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
      const result = await inspectHabboUser(candidate.nick, academyMemberKeys);
      updateHabboStatus(candidate.nickKey, result);
    } catch (error) {
      updateHabboStatus(candidate.nickKey, {
        status: "pending",
        profile: null,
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

  async function postGeneratedRequest() {
    setIsPostingForum(true);
    setStatusMessage("Postando requerimento no fórum...");

    try {
      await postForumReply(generatedRequest);
      setStatusMessage("Requerimento postado no fórum com sucesso.");
    } catch (error) {
      setStatusMessage(error.message);
    } finally {
      setIsPostingForum(false);
    }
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
              placeholder="Cole aqui a listagem de gratificações."
              rows={18}
            />
            <div className="button-row">
              <button type="button" onClick={runInspection} disabled={isProcessing || !gratificationsText.trim()}>
                {isProcessing ? "Fiscalizando..." : "Fiscalizar"}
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

            <BadgeRemovalPanel candidates={badgeRemovalCandidates} />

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
              </header>

              {candidates.length === 0 ? (
                <p className="empty-state">Nenhum candidato calculado ainda.</p>
              ) : (
                <>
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
                  <div className="final-actions">
                    <button type="button" onClick={generateRequest} disabled={finalCandidatesCount === 0}>
                      Gerar BBCode
                    </button>
                  </div>
                </>
              )}
            </section>

            {generatedRequest && (
              <section className="generated-card">
                <header>
                  <h2>BBCode gerado</h2>
                  <div className="button-row compact-actions">
                    <button type="button" onClick={copyRequest}>
                      Copiar
                    </button>
                    <button type="button" onClick={postGeneratedRequest} disabled={isPostingForum}>
                      {isPostingForum ? "Postando..." : "Postar no fórum"}
                    </button>
                  </div>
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
