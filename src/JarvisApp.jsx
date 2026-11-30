import { useState, useEffect, useCallback } from "react";

// ── DESIGN TOKENS ──────────────────────────────────────────────────────────
// Dark command-center aesthetic: deep navy base, electric amber accent,
// monospace data readouts. Feels like a Bloomberg terminal meets a war room.
const T = {
  // Fond sombre profond teinté aubergine (cohérent avec le violet Tor)
  bg0: "#0B0710",
  bg1: "#140D1C",
  bg2: "#1C1228",
  border: "rgba(180,140,210,0.16)",       // bordure "verre" translucide violacée
  accent: "#7D4698",                        // violet Tor officiel
  accentDim: "#3A2247",
  accentGlow: "rgba(125,70,152,0.45)",      // halo lumineux violet
  green: "#3DD68C",
  red: "#FF5C72",
  blue: "#9B8CFF",
  text: "#F3EEF8",
  muted: "#9A8CA8",                          // texte secondaire lavande grisé
  mono: "'JetBrains Mono', 'Courier New', monospace",
  sans: "'Inter', 'Segoe UI', system-ui, sans-serif",
  // Matériaux "Liquid Glass"
  glass: "rgba(40,26,54,0.55)",             // panneau verre dépoli
  glassSolid: "rgba(28,18,40,0.92)",        // verre plus opaque (zones de texte)
  glassHi: "rgba(255,255,255,0.06)",        // highlight de bord supérieur
  blur: "saturate(160%) blur(20px)",        // flou d'arrière-plan
};

// ── HELPERS ─────────────────────────────────────────────────────────────────
const now = () => new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
const today = () => new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const uid = () => Math.random().toString(36).slice(2, 8);

// ── SEND EMAIL VIA MAILTO ────────────────────────────────────────────────────

// ── COMPONENTS ───────────────────────────────────────────────────────────────
function Badge({ color, children }) {
  return (
    <span style={{
      background: color + "22", color, border: `1px solid ${color}44`,
      borderRadius: 4, padding: "2px 8px", fontSize: 11, fontFamily: T.mono, fontWeight: 600,
    }}>{children}</span>
  );
}

function DecisionCard({ entry }) {
  return (
    <div style={{
      background: T.glassSolid, border: `1px solid ${T.border}`, borderRadius: 8,
      padding: "14px 16px", marginBottom: 10,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <span style={{ fontFamily: T.mono, fontSize: 11, color: T.muted }}>{entry.time}</span>
        <Badge color={T.accent}>{entry.type}</Badge>
        {entry.kpi && <Badge color={T.green}>{entry.kpi}</Badge>}
      </div>
      <div style={{ fontWeight: 600, color: T.text, marginBottom: 6, fontSize: 14 }}>{entry.decision}</div>
      {entry.rationale && (
        <div style={{ fontSize: 12, color: T.muted, lineHeight: 1.6 }}>{entry.rationale}</div>
      )}
    </div>
  );
}

function Spinner() {
  const [dots, setDots] = useState(".");
  useEffect(() => {
    const t = setInterval(() => setDots(d => d.length < 3 ? d + "." : "."), 400);
    return () => clearInterval(t);
  }, []);
  return <span style={{ color: T.accent, fontFamily: T.mono }}>{dots}</span>;
}

// ── MAIN APP ─────────────────────────────────────────────────────────────────
export default function JarvisApp() {
  // Détecte l'écran étroit (smartphone) pour adapter la mise en page.
  const [isMobile, setIsMobile] = useState(typeof window !== "undefined" ? window.innerWidth < 768 : false);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const [view, setView] = useState("dashboard"); // dashboard | generate | pipeline | report | settings
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState(null);
  const [log, setLog] = useState([]);
  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [testEmailSending, setTestEmailSending] = useState(false);
  const [testEmailResult, setTestEmailResult] = useState(null);
  const [contentType, setContentType] = useState("title");
  const [topic, setTopic] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [pulse, setPulse] = useState(false);

  // Pipeline Shorts (Phase 1)
  const [pipelineNews, setPipelineNews] = useState(""); // thème d'actualité optionnel
  const [fastTopic, setFastTopic] = useState("");
  const [fastAngle, setFastAngle] = useState("");
  const [fastLoading, setFastLoading] = useState(false);
  const [fastLaunched, setFastLaunched] = useState(false);
  const [fastError, setFastError] = useState(null);
  const [newsAngle, setNewsAngle] = useState(""); // angle éditorial imposé (vide = tous angles)
  const [newsTopics, setNewsTopics] = useState(null); // sujets d'actu proposés
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsError, setNewsError] = useState(null);

  const fetchNews = async (autoGenerate) => {
    setNewsLoading(true);
    setNewsError(null);
    setNewsTopics(null);
    const jobId = `news-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      // 1. Déclenche la recherche en background (répond 202 immédiatement).
      await fetch("/.netlify/functions/fetch-news-background", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId, hint: pipelineNews.trim() || undefined, angle: newsAngle || undefined }),
      });

      // 2. Poll le résultat jusqu'à done/error (max ~60s).
      const sleep = (ms) => new Promise(r => setTimeout(r, ms));
      let topics = null;
      for (let i = 0; i < 30; i++) {
        await sleep(2500);
        const r = await fetch(`/api/news-result?jobId=${encodeURIComponent(jobId)}`);
        const raw = await r.text();
        let d;
        try { d = JSON.parse(raw); } catch { continue; }
        if (d.status === "done") { topics = d.topics || []; break; }
        if (d.status === "error") throw new Error((d.error || "Erreur recherche actu") + (d.raw ? " — réponse: " + d.raw.slice(0, 150) : ""));
        // sinon status pending/en cours → on continue à attendre
      }
      if (topics === null) throw new Error("La recherche d'actualité a dépassé le délai. Réessaie.");

      if (autoGenerate && topics.length > 0) {
        const best = topics[0];
        setPipelineNews(best.actu);
        setNewsLoading(false);
        await handleGenerateScript(best.actu);
        return;
      }
      setNewsTopics(topics);
    } catch (e) {
      setNewsError(e.message);
    }
    setNewsLoading(false);
  };
  const [pipelineTopic, setPipelineTopic] = useState("");
  const [pipelineLoading, setPipelineLoading] = useState(false);
  const [pipelineScript, setPipelineScript] = useState(null);
  const [pipelineError, setPipelineError] = useState(null);
  const [recentTopics, setRecentTopics] = useState([]); // anti-répétition
  const [currentScriptId, setCurrentScriptId] = useState(null); // id archive du script courant
  const [history, setHistory] = useState(null); // scripts archivés
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState(null);
  const [openScriptId, setOpenScriptId] = useState(null); // script déplié dans l'historique


  const saveRetention = async (id, retention, views) => {
    try {
      const res = await fetch("/api/scripts-history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, retention: retention === "" ? null : Number(retention), views: views === "" ? null : Number(views) }),
      });
      if (res.ok) {
        setHistory(prev => (prev || []).map(s => s.id === id ? { ...s, retention: retention === "" ? null : Number(retention), views: views === "" ? null : Number(views) } : s));
      }
    } catch { /* silencieux */ }
  };

  const [audioLoading, setAudioLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioUrlHosted, setAudioUrlHosted] = useState(null); // URL publique pour Shotstack
  const [audioSegmentsHosted, setAudioSegmentsHosted] = useState(null); // [{index,url,duration}] pour synchro exacte
  const [copiedField, setCopiedField] = useState(null); // fiche de publication
  const [markedPublished, setMarkedPublished] = useState(false);
  const [audioError, setAudioError] = useState(null);
  const [voiceId, setVoiceId] = useState(""); // vide = la voix de Netlify (ELEVENLABS_VOICE_ID) fait autorité
  const [ytConnected, setYtConnected] = useState(null); // null=inconnu, true/false
  const [ytReason, setYtReason] = useState(null);
  const [ytChannel, setYtChannel] = useState(null); // {id, title} chaîne liée
  const [ytChecking, setYtChecking] = useState(false);
  const [voiceIdInput, setVoiceIdInput] = useState("");
  const [voiceSaved, setVoiceSaved] = useState(false);

  // Pipeline Shorts (Phase 3 — visuels)
  const [visualsLoading, setVisualsLoading] = useState(false);
  const [visuals, setVisuals] = useState(null);
  const [visualsError, setVisualsError] = useState(null);

  // Pipeline Shorts (Phase 4 — assemblage vidéo)
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoStatus, setVideoStatus] = useState(null); // texte d'étape en cours
  const [videoUrl, setVideoUrl] = useState(null);
  const [ytPublishAt, setYtPublishAt] = useState(""); // date/heure de publication planifiée
  const [ytUploading, setYtUploading] = useState(false);
  const [ytUploadStatus, setYtUploadStatus] = useState(null);
  const [ytUploadError, setYtUploadError] = useState(null);
  const [ytPublishedId, setYtPublishedId] = useState(null);
  const [ytThumbWarning, setYtThumbWarning] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState(null);
  const [analyticsStart, setAnalyticsStart] = useState("2026-08-21");
  const [exportState, setExportState] = useState("idle"); // idle | running | done | error
  const [exportStep, setExportStep] = useState(null);
  const [exportRows, setExportRows] = useState(0);
  const [thumbLoading, setThumbLoading] = useState(false);
  const [thumbUrl, setThumbUrl] = useState(null);
  const [thumbError, setThumbError] = useState(null);
  const [videoError, setVideoError] = useState(null);

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  const handleAssembleVideo = async () => {
    if (!pipelineScript || !audioUrlHosted || !visuals) return;
    setVideoLoading(true);
    setVideoUrl(null);
    setVideoError(null);
    setVideoStatus("Génération du masque de marque (intro + fin)…");
    try {
      // 0. Génère les images de marque dans une fonction isolée (HCTI).
      //    L'intro = masque incrusté sur la 1re image Pexels. Si ça échoue, on
      //    assemble quand même la vidéo SANS intro/outro.
      let introMaskUrl = null, outroImgUrl = null;
      const firstPreview = (visuals && visuals.clips || []).find(c => c.clip && c.clip.preview);
      try {
        const bRes = await fetch("/api/generate-brand-images", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: pipelineScript.title,
            category: pipelineScript.category,
            word: pipelineScript.thumbnail_word,
            bgImage: firstPreview ? firstPreview.clip.preview : undefined,
          }),
        });
        const bRaw = await bRes.text();
        let bData; try { bData = JSON.parse(bRaw); } catch { bData = {}; }
        if (bRes.ok) { introMaskUrl = bData.introMaskUrl; outroImgUrl = bData.outroImgUrl; }
        else setVideoStatus("Masque de marque indisponible (" + (bData.error || "erreur") + ") — vidéo sans intro.");
      } catch { setVideoStatus("Masque de marque indisponible — vidéo sans intro."); }

      // 1. Lance l'assemblage (léger : ne fait plus que la recette Shotstack)
      setVideoStatus("Envoi de la recette de montage à Shotstack…");
      const res = await fetch("/api/assemble-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioUrl: audioUrlHosted,
          audioSegments: audioSegmentsHosted || undefined,
          segments: pipelineScript.narration_segments || [],
          clips: visuals.clips || [],
          title: pipelineScript.title,
          category: pipelineScript.category,
          word: pipelineScript.thumbnail_word,
          introMaskUrl,
          outroImgUrl,
        }),
      });
      const rawResp = await res.text();
      let data;
      try { data = JSON.parse(rawResp); }
      catch { throw new Error(`Erreur assemblage (HTTP ${res.status}) : ${rawResp.slice(0, 200)}`); }
      if (!res.ok) throw new Error(data.error || "Erreur assemblage");

      const renderId = data.render_id;
      if (!renderId) throw new Error("Pas d'ID de rendu retourné");

      // 2. Sonde le statut jusqu'à done/failed (max ~3 min)
      setVideoStatus("Rendu vidéo en cours sur le cloud Shotstack…");
      let attempts = 0;
      const maxAttempts = 60; // 60 x 3s = 3 min
      while (attempts < maxAttempts) {
        await sleep(3000);
        attempts++;
        const stRes = await fetch(`/api/render-status?id=${encodeURIComponent(renderId)}`);
        const st = await stRes.json();
        if (!stRes.ok) throw new Error(st.error || "Erreur statut");
        setVideoStatus(`Rendu : ${st.status}… (${attempts * 3}s)`);
        if (st.status === "done" && st.url) {
          setVideoUrl(st.url);
          addToLog({
            type: "VIDÉO",
            decision: `Vidéo assemblée : "${pipelineScript.title}"`,
            rationale: `Durée ~${data.total_duration}s · ${(visuals.clips || []).length} segments`,
            kpi: "Phase 4 ✓",
          });
          break;
        }
        if (st.status === "failed") throw new Error("Le rendu Shotstack a échoué");
      }
      if (attempts >= maxAttempts && !videoUrl) {
        throw new Error("Délai de rendu dépassé (3 min). Réessaie ou vérifie Shotstack.");
      }
    } catch (e) {
      setVideoError(e.message);
    }
    setVideoLoading(false);
    setVideoStatus(null);
  };

  const handleGenerateThumbnail = async () => {
    if (!pipelineScript) return;
    setThumbLoading(true);
    setThumbUrl(null);
    setThumbError(null);
    try {
      // Fond : image de preview du premier clip Pexels (frame fixe).
      const firstClip = (visuals && visuals.clips || []).find(c => c.clip && (c.clip.preview || c.clip.link));
      const word = pipelineScript.thumbnail_word || (pipelineScript.title || "").split(" ").slice(0, 2).join(" ");
      const res = await fetch("/api/generate-thumbnail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bgImage: firstClip ? (firstClip.clip.preview || undefined) : undefined,
          title: pipelineScript.title,
          category: pipelineScript.category,
          word,
        }),
      });
      const raw = await res.text();
      let data;
      try { data = JSON.parse(raw); } catch { throw new Error(`Réponse inattendue (HTTP ${res.status})`); }
      if (!res.ok) throw new Error(data.error || "Erreur miniature");
      if (!data.url) throw new Error("Aucune image retournée");
      setThumbUrl(data.url);
    } catch (e) {
      setThumbError(e.message);
    }
    setThumbLoading(false);
  };

  const handleFetchVisuals = async () => {
    if (!pipelineScript) return;
    setVisualsLoading(true);
    setVisuals(null);
    setVisualsError(null);
    try {
      const res = await fetch("/api/fetch-visuals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ segments: pipelineScript.narration_segments || [] }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur inconnue");
      setVisuals(data);
      addToLog({
        type: "VISUELS",
        decision: `${data.total - data.missing}/${data.total} clips récupérés (Pexels)`,
        rationale: data.missing > 0 ? `${data.missing} segment(s) sans visuel trouvé` : "Tous les segments ont un visuel",
        kpi: "Phase 3 ✓",
      });
    } catch (e) {
      setVisualsError(e.message);
    }
    setVisualsLoading(false);
  };


  const handleGenerateScript = async (newsOverride) => {
    setPipelineLoading(true);
    setPipelineScript(null);
    setPipelineError(null);
    setAudioUrl(null);
    setAudioUrlHosted(null);
    setVisuals(null);
    setVideoUrl(null);
    const jobId = `script-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      // 1. Déclenche la génération en background (répond 202 immédiatement).
      await fetch("/.netlify/functions/generate-script-background", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          topic: pipelineTopic.trim() || undefined,
          newsTheme: (typeof newsOverride === "string" && newsOverride) ? newsOverride : (pipelineNews.trim() || undefined),
          recentTopics: recentTopics.slice(0, 15),
        }),
      });

      // 2. Poll le résultat jusqu'à done/error (max ~2,5 min).
      const sleep = (ms) => new Promise(r => setTimeout(r, ms));
      let data = null;
      for (let i = 0; i < 60; i++) {
        await sleep(2500);
        const r = await fetch(`/api/script-result?jobId=${encodeURIComponent(jobId)}`);
        const raw = await r.text();
        let d;
        try { d = JSON.parse(raw); } catch { continue; }
        if (d.status === "done") { data = d; break; }
        if (d.status === "error") throw new Error((d.error || "Erreur génération") + (d.raw ? " — " + d.raw.slice(0, 150) : ""));
        // pending → on continue à attendre
      }
      if (!data) throw new Error("La génération a dépassé le délai d'attente. Réessaie.");

      setPipelineScript(data.script);
      setRecentTopics(prev => [data.script.title, ...prev].slice(0, 30));

      // Archive le script dans l'historique persistant (pour comparaison future).
      try {
        const arch = await fetch("/api/scripts-history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ script: data.script }),
        });
        const archData = await arch.json();
        if (arch.ok && archData.id) setCurrentScriptId(archData.id);
      } catch { /* archivage best-effort, ne bloque pas la génération */ }

      addToLog({
        type: "SCRIPT SHORTS",
        decision: data.script.title,
        rationale: (data.script.category ? `[${data.script.category}] ` : "") + (data.script.rationale || ""),
        kpi: `~${data.script.total_duration_estimate_sec}s`,
      });
    } catch (e) {
      setPipelineError(e.message);
    }
    setPipelineLoading(false);
  };


  // Upload direct navigateur → YouTube (évite de faire transiter le MP4 par nos
  // fonctions). Vidéo en PRIVÉ + date de publication planifiée (publishAt).
  // Cœur d'upload réutilisable : publie une vidéo (privée + planifiée) sur
  // YouTube. Utilisé par la publication manuelle ET par la validation autonome.
  const publishItemToYouTube = async ({ videoUrl, title, description, publishAt }, onStatus) => {
    const status = onStatus || (() => {});
    status("Authentification YouTube…");
    const tokRes = await fetch("/api/youtube-token", { method: "POST" });
    const tokData = await tokRes.json();
    if (!tokRes.ok) {
      if (tokData.reason === "expired") throw new Error("Connexion YouTube expirée. Va dans Paramètres → Reconnecter.");
      if (tokData.reason === "not_connected") throw new Error("YouTube non connecté. Va dans Paramètres → Connecter YouTube.");
      throw new Error(tokData.error || "Impossible d'obtenir l'accès YouTube");
    }
    const accessToken = tokData.access_token;

    status("Récupération de la vidéo…");
    const vidResp = await fetch(videoUrl);
    const videoBlob = await vidResp.blob();

    const publishAtIso = publishAt ? new Date(publishAt).toISOString() : null;
    const baseDesc = description || "";
    const descWithTag = /#shorts/i.test(baseDesc) ? baseDesc : (baseDesc ? baseDesc + "\n\n#Shorts" : "#Shorts");
    const metadata = {
      snippet: { title: (title || "Actu Crue").slice(0, 100), description: descWithTag, categoryId: "25" },
      status: { privacyStatus: "private", selfDeclaredMadeForKids: false, ...(publishAtIso ? { publishAt: publishAtIso } : {}) },
    };

    status("Ouverture du transfert vers YouTube…");
    const initRes = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
      method: "POST",
      headers: { "Authorization": `Bearer ${accessToken}`, "Content-Type": "application/json", "X-Upload-Content-Type": "video/mp4" },
      body: JSON.stringify(metadata),
    });
    if (!initRes.ok) {
      const errTxt = await initRes.text();
      throw new Error("YouTube a refusé l'ouverture du transfert : " + errTxt.slice(0, 200));
    }
    const uploadUrl = initRes.headers.get("location");
    if (!uploadUrl) throw new Error("YouTube n'a pas renvoyé d'URL de transfert");

    status("Envoi de la vidéo à YouTube… (ne ferme pas l'app)");
    const upRes = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": "video/mp4" }, body: videoBlob });
    const upData = await upRes.json();
    if (!upRes.ok) throw new Error("Échec de l'envoi : " + (upData.error?.message || "erreur inconnue"));

    addToLog({
      type: "PUBLICATION YOUTUBE",
      decision: `Uploadée (privée) : "${title}"`,
      rationale: publishAtIso ? `Publication planifiée : ${new Date(publishAtIso).toLocaleString("fr-FR")}` : "En privé, sans date",
      kpi: "Phase 5 ✓",
    });
    return upData.id;
  };

  const handlePublishYouTube = async () => {
    if (!videoUrl || !pipelineScript) return;
    setYtUploading(true);
    setYtUploadError(null);
    setYtPublishedId(null);
    try {
      const videoId = await publishItemToYouTube({
        videoUrl,
        title: pipelineScript.title,
        description: pipelineScript.description,
        publishAt: ytPublishAt,
      }, setYtUploadStatus);

      setYtPublishedId(videoId);
      setYtUploadStatus(null);
      setYtThumbWarning("ℹ️ Miniature : YouTube choisit une frame de la vidéo pour les Shorts (upload custom réservé au Programme Partenaire). Ton intro-masque sert de couverture.");
    } catch (e) {
      setYtUploadError(e.message);
      setYtUploadStatus(null);
    }
    setYtUploading(false);
  };

  // Envoie un mail de test via Resend (vérifie la brique email autonome).
  const sendTestEmail = async () => {
    setTestEmailSending(true);
    setTestEmailResult(null);
    try {
      const r = await fetch("/api/send-email", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: savedEmail }),
      });
      const d = await r.json();
      setTestEmailResult(d.ok
        ? "✓ Mail envoyé ! Vérifie ta boîte (et les spams). S'il est là, la brique email fonctionne."
        : "Échec : " + (d.error || "erreur inconnue"));
    } catch (e) {
      setTestEmailResult("Erreur réseau : " + e.message);
    }
    setTestEmailSending(false);
  };

  // Mode rapide : lance la chaîne complète en fond depuis un sujet imposé.
  const launchFastPipeline = async (topicOverride) => {
    const rawTopic = (typeof topicOverride === "string" && topicOverride) ? topicOverride : fastTopic;
    if (!rawTopic.trim()) return;
    setFastLoading(true);
    setFastError(null);
    const angleLabels = { finance: "angle finance / pouvoir d'achat", environnement: "angle environnement / climat", geopolitique: "angle géopolitique / conflits", tech: "angle tech / science / santé" };
    const topic = fastAngle && angleLabels[fastAngle]
      ? `${rawTopic.trim()} — traiter sous l'${angleLabels[fastAngle]}`
      : rawTopic.trim();
    try {
      const r = await fetch("/.netlify/functions/manual-pipeline-background", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      if (!r.ok && r.status !== 202) {
        const d = await r.json().catch(() => ({}));
        throw new Error(d.error || `HTTP ${r.status}`);
      }
      setFastLaunched(true);
      addToLog({ type: "PIPELINE RAPIDE", decision: `Lancé : "${rawTopic.trim()}"`, rationale: "Chaîne complète en fond → À valider", kpi: "⚡" });
    } catch (e) {
      setFastError("Lancement échoué : " + e.message);
    }
    setFastLoading(false);
  };

  // File d'attente de validation (vidéos autonomes en attente d'approbation).
  const [validationItems, setValidationItems] = useState(null);
  const [validationLoading, setValidationLoading] = useState(false);
  const [validationBusy, setValidationBusy] = useState(null); // id en cours
  const [validationDates, setValidationDates] = useState({}); // date choisie par item (si pas de créneau auto)

  // Téléchargement d'une vidéo produite (pour publication manuelle, ex. TikTok).
  // Passe par fetch + blob : l'attribut download seul est ignoré sur un autre domaine (S3).
  const [dl, setDl] = useState({}); // { [id]: { pct, error } }
  const [copied, setCopied] = useState(null);
  const slugify = (s) => (s || "video").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "video";
  const downloadVideo = async (item) => {
    setDl(p => ({ ...p, [item.id]: { pct: 0 } }));
    try {
      const r = await fetch(item.videoUrl);
      if (!r.ok) throw new Error("HTTP " + r.status);
      const total = Number(r.headers.get("content-length")) || 0;
      const reader = r.body.getReader();
      const chunks = []; let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value); got += value.length;
        if (total) setDl(p => ({ ...p, [item.id]: { pct: Math.round(100 * got / total) } }));
      }
      const url = URL.createObjectURL(new Blob(chunks, { type: "video/mp4" }));
      const a = document.createElement("a");
      a.href = url; a.download = `actu-crue-${slugify(item.title)}.mp4`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setDl(p => { const n = { ...p }; delete n[item.id]; return n; });
    } catch (e) {
      setDl(p => ({ ...p, [item.id]: { error: true } }));
    }
  };
  const copyCaption = async (item) => {
    const txt = [item.title, item.description].filter(Boolean).join("\n\n");
    try { await navigator.clipboard.writeText(txt); setCopied(item.id); setTimeout(() => setCopied(null), 2000); } catch {}
  };

  const loadValidationQueue = async () => {
    setValidationLoading(true);
    try {
      const r = await fetch("/api/validation-queue", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "list" }),
      });
      const d = await r.json();
      setValidationItems(d.items || []);
    } catch {
      setValidationItems([]);
    }
    setValidationLoading(false);
  };

  const rejectValidation = async (id) => {
    setValidationBusy(id);
    try {
      await fetch("/api/validation-queue", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "decide", id, decision: "rejected" }),
      });
      await loadValidationQueue();
    } catch { /* ignore */ }
    setValidationBusy(null);
  };

  // Approuver = upload SERVEUR (background) : le serveur télécharge la vidéo
  // (pas de CORS) et l'envoie à YouTube. On déclenche puis on sonde le statut.
  const approveValidation = async (item) => {
    // Si la vidéo n'a pas de date auto, on exige que l'utilisateur en choisisse une.
    const chosenDate = validationDates[item.id];
    if (!item.publishAt && !chosenDate) {
      alert("Choisis une date de publication (ou elle partira en privé sans planification).");
    }
    setValidationBusy(item.id);
    try {
      await fetch("/.netlify/functions/youtube-upload-background", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, publishAtOverride: chosenDate || null }),
      });
      // Sonde le statut jusqu'à done/error (max ~3 min).
      const sleep = (ms) => new Promise(r => setTimeout(r, ms));
      let final = null;
      for (let i = 0; i < 36; i++) {
        await sleep(5000);
        try {
          const r = await fetch(`/api/youtube-upload-status?id=${encodeURIComponent(item.id)}`);
          const d = await r.json();
          if (d.status === "done") { final = d; break; }
          if (d.status === "error") throw new Error(d.error || "upload échoué");
        } catch (e) { if (/upload échoué/.test(e.message)) throw e; }
      }
      if (!final) throw new Error("délai d'upload dépassé — réessaie ou vérifie YouTube Studio");
      addToLog({ type: "PUBLICATION YOUTUBE", decision: `Publiée (auto) : "${item.title}"`, rationale: "Upload serveur, privé + planifié", kpi: "Auto ✓" });
      // Multi-plateforme : on déclenche IG + Facebook + TikTok (brouillon) en
      // arrière-plan, sans bloquer l'interface (le statut est consultable à part).
      try {
        await fetch("/.netlify/functions/crosspost-background", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: item.id, publishAtOverride: chosenDate || null }),
        });
        addToLog({ type: "MULTI-PLATEFORME", decision: `Demande multi-plateforme transmise : "${item.title}"`, rationale: "Upload-Post — publie seulement sur les plateformes dont l'interrupteur est actif (court : Instagram/Facebook/TikTok/LinkedIn ; long : LinkedIn)", kpi: "Auto ✓" });
      } catch { /* le multi-plateforme ne doit pas casser la publication YouTube */ }
      await loadValidationQueue();
    } catch (e) {
      alert("Publication échouée : " + e.message);
    }
    setValidationBusy(null);
  };

  // Récupère les stats par vidéo depuis une date (API YouTube Analytics).
  // Lance l'export CSV complet (background) et suit sa progression.
  const startExport = async () => {
    setExportState("running");
    setExportStep("démarrage…");
    try {
      await fetch("/.netlify/functions/export-analysis-background", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startDate: analyticsStart }),
      });
      const sleep = (ms) => new Promise(r => setTimeout(r, ms));
      for (let i = 0; i < 90; i++) { // jusqu'à ~7,5 min
        await sleep(5000);
        const r = await fetch("/api/export-status");
        const d = await r.json();
        if (d.status === "running") setExportStep(d.step || "en cours…");
        if (d.status === "done") { setExportRows(d.rows || 0); setExportState("done"); return; }
        if (d.status === "error") { setExportStep(d.error || "erreur"); setExportState("error"); return; }
      }
      setExportStep("délai dépassé"); setExportState("error");
    } catch (e) {
      setExportStep(e.message); setExportState("error");
    }
  };

  const fetchAnalytics = async () => {
    setAnalyticsLoading(true);
    setAnalyticsError(null);
    try {
      const r = await fetch("/api/youtube-analytics", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startDate: analyticsStart }),
      });
      const d = await r.json();
      if (d.error) {
        setAnalyticsError(d.needReconnect
          ? "Accès aux statistiques non autorisé. Va dans Paramètres → Reconnecter (et accepte bien la lecture des stats sur l'écran Google), puis réessaie.\n\nErreur exacte de YouTube : " + d.error
          : "Erreur : " + d.error);
        setAnalytics(null);
      } else {
        setAnalytics(d);
      }
    } catch (e) {
      setAnalyticsError("Erreur réseau : " + e.message);
    }
    setAnalyticsLoading(false);
  };

  // Vérifie l'état de connexion YouTube (OAuth).
  const checkYouTube = async () => {
    setYtChecking(true);
    try {
      const r = await fetch("/api/youtube-status");
      const d = await r.json();
      setYtConnected(!!d.connected);
      setYtReason(d.reason || null);
      setYtChannel(d.channel || null);
    } catch {
      setYtConnected(false); setYtReason("error");
    }
    setYtChecking(false);
  };

  // Pipeline Shorts (Phase 2 — voix off, SEGMENT PAR SEGMENT pour une synchro exacte)
  const handleGenerateAudio = async () => {
    if (!pipelineScript) return;
    setAudioLoading(true);
    setAudioUrl(null);
    setAudioUrlHosted(null);
    setAudioSegmentsHosted(null);
    setAudioError(null);
    const segs = pipelineScript.narration_segments || [];
    try {
      // Décode la durée réelle d'un MP3 base64 via l'AudioContext du navigateur.
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const measureDuration = async (base64) => {
        const bin = atob(base64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const decoded = await audioCtx.decodeAudioData(bytes.buffer.slice(0));
        return decoded.duration;
      };

      const hostedSegments = [];
      let totalChars = 0;
      for (let i = 0; i < segs.length; i++) {
        setAudioError(null);
        // 1. Génère la voix de CE segment
        const res = await fetch("/api/generate-audio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: segs[i].text, voiceId: voiceId.trim() || undefined }),
        });
        const raw = await res.text();
        let data;
        try { data = JSON.parse(raw); } catch { throw new Error(`Segment ${i + 1} : réponse audio invalide`); }
        if (!res.ok) throw new Error(`Segment ${i + 1} : ${data.error || "erreur voix off"}`);
        totalChars += data.chars_used || segs[i].text.length;

        // 2. Mesure sa durée RÉELLE
        let duration = 5;
        try { duration = await measureDuration(data.audio_base64); } catch { /* garde le défaut */ }

        // 3. Héberge ce segment pour Shotstack
        const hostRes = await fetch("/api/store-audio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ audio_base64: data.audio_base64 }),
        });
        const hostData = await hostRes.json();
        if (!hostRes.ok || !hostData.url) throw new Error(`Segment ${i + 1} : hébergement audio échoué (${hostData.error || "?"})`);

        hostedSegments.push({ index: i, url: hostData.url, duration });
        // Le premier segment sert d'aperçu écoutable.
        if (i === 0) setAudioUrl(`data:${data.mime};base64,${data.audio_base64}`);
      }

      setAudioSegmentsHosted(hostedSegments);
      setAudioUrlHosted(hostedSegments[0]?.url || null); // compat (présence = prêt)

      addToLog({
        type: "VOIX OFF",
        decision: `Voix off générée (${hostedSegments.length} segments synchronisés)`,
        rationale: `${totalChars} caractères ElevenLabs · durées réelles mesurées`,
        kpi: "Phase 2 ✓",
      });
    } catch (e) {
      setAudioError(e.message);
    }
    setAudioLoading(false);
  };


  // Pulse animation on new log entry
  useEffect(() => {
    if (log.length > 0) { setPulse(true); setTimeout(() => setPulse(false), 600); }
  }, [log.length]);

  useEffect(() => {
    if (view === "settings" && ytConnected === null) checkYouTube();
  }, [view]);

  const addToLog = (entry) => {
    setLog(prev => [{ id: uid(), time: now(), ...entry }, ...prev]);
  };




  // ── LAYOUT ──────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: T.bg0, color: T.text, fontFamily: T.sans, display: "flex", flexDirection: "column", position: "relative", overflow: "hidden" }}>

      {/* Ambient Liquid-Glass background : halos violets diffus + grain doux */}
      <style>{`
        @keyframes acFloat { 0%{transform:translate(0,0)} 50%{transform:translate(40px,-30px)} 100%{transform:translate(0,0)} }
        .ac-glass { background: ${T.glass}; -webkit-backdrop-filter: ${T.blur}; backdrop-filter: ${T.blur};
          border: 1px solid ${T.border}; box-shadow: inset 0 1px 0 ${T.glassHi}, 0 8px 32px rgba(0,0,0,0.36); }
        .ac-panel { background: ${T.glass}; -webkit-backdrop-filter: ${T.blur}; backdrop-filter: ${T.blur};
          border: 1px solid ${T.border}; border-radius: 20px;
          box-shadow: inset 0 1px 0 ${T.glassHi}, 0 8px 32px rgba(0,0,0,0.36); }
        input::placeholder, textarea::placeholder { color: ${T.muted}; opacity: 0.7; }
        * { scrollbar-color: ${T.accent} transparent; }
      `}</style>
      <div aria-hidden style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-10%", left: "-5%", width: 520, height: 520, borderRadius: "50%",
          background: `radial-gradient(circle, ${T.accentGlow} 0%, transparent 70%)`, filter: "blur(40px)", animation: "acFloat 18s ease-in-out infinite" }} />
        <div style={{ position: "absolute", bottom: "-15%", right: "-8%", width: 620, height: 620, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(125,70,152,0.30) 0%, transparent 70%)`, filter: "blur(50px)", animation: "acFloat 22s ease-in-out infinite reverse" }} />
        <div style={{ position: "absolute", top: "40%", left: "55%", width: 360, height: 360, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(155,140,255,0.14) 0%, transparent 70%)`, filter: "blur(40px)", animation: "acFloat 26s ease-in-out infinite" }} />
      </div>

      {/* Tout le contenu au-dessus du fond ambiant */}
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}>

      {/* TOP BAR */}
      <header className="ac-glass" style={{
        padding: isMobile ? "0 14px" : "0 24px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 100, borderRadius: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 34, height: 34, background: T.accent, borderRadius: 9,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 800, fontSize: 15, color: "#fff", fontFamily: "'Space Grotesk', 'Inter', sans-serif",
            boxShadow: `0 0 16px ${T.accentGlow}`, letterSpacing: "-0.5px",
          }}>AC</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, letterSpacing: "0.12em" }}>ACTU CRUE</div>
            <div style={{ fontSize: 10, color: T.muted, fontFamily: T.mono }}>Moteur de contenu</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: T.green, boxShadow: `0 0 8px ${T.green}` }} />
          <span style={{ fontSize: 11, fontFamily: T.mono, color: T.green }}>ACTIF</span>
          {!isMobile && <span style={{ fontSize: 11, fontFamily: T.mono, color: T.muted, marginLeft: 8 }}>{today()}</span>}
        </div>
      </header>

      {/* BODY */}
      <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", flex: 1 }}>

        {/* SIDEBAR — verticale sur desktop, barre horizontale scrollable sur mobile */}
        <nav className="ac-glass" style={{
          width: isMobile ? "100%" : 200,
          padding: isMobile ? "8px 4px" : "20px 0",
          display: "flex",
          flexDirection: isMobile ? "row" : "column",
          gap: isMobile ? 4 : 2,
          borderRadius: 0,
          borderRight: isMobile ? "none" : `1px solid ${T.border}`,
          borderBottom: isMobile ? `1px solid ${T.border}` : "none",
          overflowX: isMobile ? "auto" : "visible",
          flexShrink: 0,
        }}>
          {[
            { id: "dashboard", icon: "⬡", label: "Dashboard" },
            { id: "pipeline", icon: "▶", label: "Pipeline Shorts" },
            { id: "validation", icon: "✓", label: "À valider" },
            { id: "settings", icon: "◎", label: "Paramètres" },
          ].map(item => (
            <button key={item.id} onClick={() => { setView(item.id); if (item.id === "validation") loadValidationQueue(); }} style={{
              display: "flex", alignItems: "center", gap: isMobile ? 6 : 10,
              padding: isMobile ? "8px 12px" : "10px 20px",
              background: view === item.id ? `linear-gradient(90deg, ${T.accentGlow}, transparent)` : "transparent",
              color: view === item.id ? "#fff" : T.muted,
              border: "none",
              borderLeft: isMobile ? "none" : (view === item.id ? `2px solid ${T.accent}` : "2px solid transparent"),
              borderBottom: isMobile ? (view === item.id ? `2px solid ${T.accent}` : "2px solid transparent") : "none",
              cursor: "pointer", fontSize: 13, fontWeight: view === item.id ? 600 : 400,
              textAlign: "left", width: isMobile ? "auto" : "100%",
              whiteSpace: "nowrap", flexShrink: 0, transition: "all 0.15s",
              borderRadius: isMobile ? 8 : 0,
            }}>
              <span style={{ fontFamily: T.mono, fontSize: 16 }}>{item.icon}</span>
              {item.label}
            </button>
          ))}

        </nav>

        {/* MAIN CONTENT */}
        <main style={{ flex: 1, padding: isMobile ? 16 : 28, overflowY: "auto", maxHeight: isMobile ? "none" : "calc(100vh - 56px)", minWidth: 0 }}>

          {/* ── DASHBOARD ── */}
          {view === "dashboard" && (
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>
                Vue d'ensemble
              </h2>
              <p style={{ color: T.muted, fontSize: 13, marginBottom: 28 }}>
                Moteur autonome — actualité mondiale décryptée — YouTube
              </p>

              {/* STATS */}
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: isMobile ? 10 : 16, marginBottom: 28 }}>
                {[
                  { label: "Format cible", value: "~90s", sub: "Actu mondiale → toi", color: T.accent },
                  { label: "Décisions loguées", value: log.length, sub: "aujourd'hui", color: T.blue },
                  { label: "Rapport email", value: savedEmail ? "✓ configuré" : "non configuré", sub: savedEmail || "→ Paramètres", color: savedEmail ? T.green : T.red },
                ].map((s, i) => (
                  <div key={i} style={{ background: T.glass, backdropFilter: T.blur, WebkitBackdropFilter: T.blur, border: `1px solid ${T.border}`, borderRadius: 18, padding: 20, boxShadow: `inset 0 1px 0 ${T.glassHi}, 0 8px 32px rgba(0,0,0,0.36)` }}>
                    <div style={{ fontSize: 11, color: T.muted, fontFamily: T.mono, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.label}</div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: s.color, fontFamily: T.mono }}>{s.value}</div>
                    <div style={{ fontSize: 11, color: T.muted, marginTop: 4 }}>{s.sub}</div>
                  </div>
                ))}
              </div>

              {/* ANALYTICS DU BATCH */}
              <div style={{ background: T.glass, backdropFilter: T.blur, WebkitBackdropFilter: T.blur, border: `1px solid ${T.border}`, borderRadius: 18, padding: 20, boxShadow: `inset 0 1px 0 ${T.glassHi}, 0 8px 32px rgba(0,0,0,0.36)`, marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
                  <div style={{ fontSize: 11, fontFamily: T.mono, color: T.accent, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                    ◈ Performances des vidéos
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 10, color: T.muted, fontFamily: T.mono }}>depuis le</span>
                    <input type="date" value={analyticsStart} onChange={e => setAnalyticsStart(e.target.value)}
                      style={{ background: T.bg0, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 8px", color: T.text, fontSize: 12, fontFamily: T.mono, colorScheme: "dark", outline: "none" }} />
                    <button onClick={fetchAnalytics} disabled={analyticsLoading} style={{
                      padding: "6px 14px", background: analyticsLoading ? T.accentDim : T.accent, color: "#fff",
                      border: "none", borderRadius: 6, cursor: analyticsLoading ? "not-allowed" : "pointer", fontSize: 12, fontWeight: 700,
                    }}>{analyticsLoading ? "Chargement…" : "Analyser"}</button>
                    <button onClick={startExport} disabled={exportState === "running"} style={{
                      padding: "6px 14px", background: "transparent", color: T.accent,
                      border: `1px solid ${T.accent}`, borderRadius: 6, cursor: exportState === "running" ? "wait" : "pointer", fontSize: 12, fontWeight: 700,
                    }}>{exportState === "running" ? (exportStep || "Export…") : "⬇ Export CSV complet"}</button>
                  </div>
                </div>
                {exportState === "done" && (
                  <div style={{ marginBottom: 14, padding: 10, background: `${T.green}15`, border: `1px solid ${T.green}44`, borderRadius: 8, fontSize: 12, color: T.text }}>
                    ✓ Export prêt ({exportRows} vidéos). <a href="/api/export-download" style={{ color: T.accent, fontWeight: 700 }}>Télécharger le CSV</a>
                  </div>
                )}
                {exportState === "error" && (
                  <div style={{ marginBottom: 14, padding: 10, background: `${T.red}15`, borderRadius: 8, fontSize: 12, color: T.red }}>Export échoué : {exportStep}</div>
                )}

                {analyticsError && (
                  <div style={{ fontSize: 12, color: T.red, lineHeight: 1.6, padding: 10, background: `${T.red}11`, borderRadius: 8, whiteSpace: "pre-line" }}>{analyticsError}</div>
                )}

                {analytics && analytics.summary && (
                  <>
                    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: 12, marginBottom: 16 }}>
                      {[
                        { l: "Vidéos", v: analytics.summary.count },
                        { l: "Vues totales", v: analytics.summary.totalViews },
                        { l: "Rétention moy.", v: analytics.summary.avgRetention + "%" },
                        { l: "Abonnés gagnés", v: (analytics.summary.totalSubs >= 0 ? "+" : "") + analytics.summary.totalSubs },
                      ].map((s, i) => (
                        <div key={i} style={{ background: T.glassSolid, borderRadius: 10, padding: 12 }}>
                          <div style={{ fontSize: 10, color: T.muted, fontFamily: T.mono, marginBottom: 4 }}>{s.l}</div>
                          <div style={{ fontSize: 20, fontWeight: 800, color: T.accent, fontFamily: T.mono }}>{s.v}</div>
                        </div>
                      ))}
                    </div>
                    {analytics.videos.length === 0 ? (
                      <div style={{ fontSize: 12, color: T.muted }}>Aucune vidéo trouvée sur cette période.</div>
                    ) : (
                      <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                          <thead>
                            <tr style={{ color: T.muted, fontFamily: T.mono, textAlign: "left" }}>
                              <th style={{ padding: "6px 8px" }}>Titre</th>
                              <th style={{ padding: "6px 8px", textAlign: "right" }}>Vues</th>
                              <th style={{ padding: "6px 8px", textAlign: "right" }}>Vue moy.</th>
                              <th style={{ padding: "6px 8px", textAlign: "right" }}>Démarrage</th>
                              <th style={{ padding: "6px 8px", textAlign: "right" }}>Rétention</th>
                              <th style={{ padding: "6px 8px", textAlign: "right" }}>Abonnés</th>
                            </tr>
                          </thead>
                          <tbody>
                            {analytics.videos.map((v, i) => (
                              <tr key={i} style={{ borderTop: `1px solid ${T.border}` }}>
                                <td style={{ padding: "8px", maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.title}</td>
                                <td style={{ padding: "8px", textAlign: "right", fontFamily: T.mono, fontWeight: 700 }}>{v.views}</td>
                                <td style={{ padding: "8px", textAlign: "right", fontFamily: T.mono }}>{v.avgViewDurationSec}s</td>
                                <td style={{ padding: "8px", textAlign: "right", fontFamily: T.mono, color: v.startRetention == null ? T.muted : v.startRetention >= 70 ? T.green : v.startRetention >= 50 ? T.blue : T.red }}>{v.startRetention == null ? "—" : v.startRetention + "%"}</td>
                                <td style={{ padding: "8px", textAlign: "right", fontFamily: T.mono, color: v.avgViewPercentage >= 50 ? T.green : v.avgViewPercentage >= 30 ? T.blue : T.red }}>{v.avgViewPercentage}%</td>
                                <td style={{ padding: "8px", textAlign: "right", fontFamily: T.mono }}>{v.subscribersGained > 0 ? "+" : ""}{v.subscribersGained}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </>
                )}

                {!analytics && !analyticsError && !analyticsLoading && (
                  <div style={{ fontSize: 12, color: T.muted, lineHeight: 1.6 }}>
                    Clique "Analyser" pour charger les performances de tes vidéos depuis la date choisie (vues, rétention, durée moyenne vue, abonnés gagnés). Nécessite d'avoir reconnecté YouTube après l'ajout de l'accès stats.
                  </div>
                )}
              </div>

              {/* MARKET INTEL */}
              <div style={{ background: T.glass, backdropFilter: T.blur, WebkitBackdropFilter: T.blur, border: `1px solid ${T.border}`, borderRadius: 18, padding: 20, boxShadow: `inset 0 1px 0 ${T.glassHi}, 0 8px 32px rgba(0,0,0,0.36)`, marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontFamily: T.mono, color: T.accent, marginBottom: 14, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                  ◈ Champ éditorial — Actu Crue
                </div>
                <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 12 }}>
                  {[
                    { label: "Géopolitique & éco", value: "Cœur de cible", trend: "◆" },
                    { label: "Business & marchés", value: "Fort impact", trend: "◆" },
                    { label: "Tech · Science · Santé", value: "À suivre", trend: "◆" },
                    { label: "Angle : retombées pour toi", value: "Signature", trend: "✓" },
                  ].map((m, i) => (
                    <div key={i} style={{ padding: "10px 14px", background: T.glassSolid, borderRadius: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 12, color: T.muted }}>{m.label}</span>
                      <span style={{ fontFamily: T.mono, fontSize: 13, color: T.green, fontWeight: 700 }}>{m.trend} {m.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* QUICK START */}
              <div style={{ background: `${T.accent}11`, border: `1px solid ${T.accent}33`, borderRadius: 10, padding: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: T.accent, marginBottom: 8 }}>▶ Démarrage rapide</div>
                <div style={{ fontSize: 12, color: T.muted, lineHeight: 1.8 }}>
                  1. Configure ton email dans <strong style={{ color: T.text }}>Paramètres</strong> pour les rapports quotidiens<br />
                  2. Va dans <strong style={{ color: T.text }}>Générer</strong> pour produire ton premier contenu<br />
                  3. Chaque décision est automatiquement loguée dans le <strong style={{ color: T.text }}>Journal</strong>
                </div>
              </div>
            </div>
          )}

          {/* ── À VALIDER (file d'attente autonome) ── */}
          {view === "validation" && (
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 4 }}>
                <h2 style={{ fontSize: 22, fontWeight: 800 }}>À valider</h2>
                <button onClick={loadValidationQueue} disabled={validationLoading} style={{
                  padding: "7px 14px", background: "transparent", border: `1px solid ${T.border}`,
                  borderRadius: 8, cursor: "pointer", fontSize: 12, fontFamily: T.mono, color: T.muted,
                }}>{validationLoading ? "…" : "Rafraîchir"}</button>
              </div>
              <p style={{ fontSize: 13, color: T.muted, marginBottom: 20 }}>
                Les vidéos produites automatiquement t'attendent ici. Prévisualise, puis publie (privé + planifié) ou rejette.
              </p>

              {validationLoading && !validationItems && (
                <div style={{ fontSize: 13, color: T.muted }}>Chargement…</div>
              )}

              {validationItems && validationItems.length === 0 && (
                <div style={{ background: T.glass, backdropFilter: T.blur, WebkitBackdropFilter: T.blur, border: `1px solid ${T.border}`, borderRadius: 18, padding: 32, textAlign: "center" }}>
                  <div style={{ fontSize: 14, color: T.muted, lineHeight: 1.7 }}>
                    Aucune vidéo en attente. Quand le pipeline autonome tournera, tes vidéos du jour apparaîtront ici pour validation.
                  </div>
                </div>
              )}

              {validationItems && validationItems.map(item => (
                <div key={item.id} style={{ background: T.glass, backdropFilter: T.blur, WebkitBackdropFilter: T.blur, border: `1px solid ${T.border}`, borderRadius: 18, padding: 20, marginBottom: 16, boxShadow: `inset 0 1px 0 ${T.glassHi}, 0 8px 32px rgba(0,0,0,0.36)` }}>
                  <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
                    {item.videoUrl && (
                      <video controls src={item.videoUrl} style={{ width: isMobile ? "100%" : 200, maxWidth: isMobile ? 320 : 200, borderRadius: 10, background: "#000" }} />
                    )}
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 8, lineHeight: 1.3 }}>{item.title || "(sans titre)"}</div>
                      {item.description && (
                        <div style={{ fontSize: 12, color: T.muted, lineHeight: 1.6, marginBottom: 10, maxHeight: 90, overflow: "hidden" }}>{item.description}</div>
                      )}
                      {item.publishAt ? (
                        <div style={{ fontSize: 11, fontFamily: T.mono, color: T.muted, marginBottom: 14 }}>
                          Publication prévue : {new Date(item.publishAt).toLocaleString("fr-FR")}
                          {item.createdAt ? ` · créée le ${new Date(item.createdAt).toLocaleDateString("fr-FR")}` : ""}
                        </div>
                      ) : (
                        <div style={{ marginBottom: 14 }}>
                          <label style={{ fontSize: 10, fontFamily: T.mono, color: T.muted, display: "block", marginBottom: 6 }}>
                            CHOISIS LA DATE DE PUBLICATION (aucun créneau auto ce soir)
                          </label>
                          <input type="datetime-local"
                            value={validationDates[item.id] || ""}
                            onChange={e => setValidationDates(prev => ({ ...prev, [item.id]: e.target.value }))}
                            style={{ background: T.bg0, border: `1px solid ${T.border}`, borderRadius: 6, padding: "8px 10px", color: T.text, fontSize: 13, fontFamily: T.sans, colorScheme: "dark", outline: "none" }} />
                        </div>
                      )}
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        <button onClick={() => approveValidation(item)} disabled={validationBusy === item.id} style={{
                          padding: "10px 20px", background: validationBusy === item.id ? T.accentDim : T.accent, color: "#fff",
                          border: "none", borderRadius: 8, cursor: validationBusy === item.id ? "not-allowed" : "pointer", fontWeight: 800, fontSize: 13,
                        }}>{validationBusy === item.id ? "Publication…" : "✓ Valider et publier"}</button>
                        <button onClick={() => rejectValidation(item.id)} disabled={validationBusy === item.id} style={{
                          padding: "10px 20px", background: "transparent", color: T.red,
                          border: `1px solid ${T.red}55`, borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 13,
                        }}>Rejeter</button>
                      </div>
                      {item.videoUrl && (
                        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 12 }}>
                          <button onClick={() => downloadVideo(item)} disabled={dl[item.id] && !dl[item.id].error} style={{
                            padding: "8px 16px", background: "transparent", color: T.text,
                            border: `1px solid ${T.border}`, borderRadius: 8, cursor: dl[item.id] && !dl[item.id].error ? "wait" : "pointer", fontWeight: 700, fontSize: 12,
                          }}>{dl[item.id] && !dl[item.id].error ? `Téléchargement… ${dl[item.id].pct || 0} %` : "⬇ Télécharger la vidéo (.mp4)"}</button>
                          <button onClick={() => copyCaption(item)} style={{
                            padding: "8px 16px", background: "transparent", color: T.muted,
                            border: `1px solid ${T.border}`, borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 12,
                          }}>{copied === item.id ? "✓ Copié" : "Copier titre + description"}</button>
                          {dl[item.id] && dl[item.id].error && (
                            <span style={{ fontSize: 11, color: T.red }}>
                              Échec. <a href={item.videoUrl} target="_blank" rel="noreferrer" style={{ color: T.accent }}>Ouvrir la vidéo</a> puis clic droit → Enregistrer sous.
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── PIPELINE SHORTS (Phase 1) ── */}
          {view === "pipeline" && (
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Pipeline vidéo</h2>
              <p style={{ color: T.muted, fontSize: 13, marginBottom: 20 }}>
                Donne un sujet ou laisse Actu Crue t'en proposer, choisis l'angle, un clic — tout s'enchaîne en fond et la vidéo arrive dans <b style={{ color: T.text }}>« À valider »</b>.
              </p>

              {/* MODE RAPIDE — chaîne complète en un clic (mode par défaut) */}
              <div style={{ marginBottom: 24, padding: 18, background: `${T.accent}11`, border: `1px solid ${T.accent}55`, borderRadius: 14 }}>
                <div style={{ fontSize: 12, fontFamily: T.mono, color: T.accent, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  ⚡ Produire une vidéo
                </div>

                {/* Angle (partagé pour saisie libre ET propositions) */}
                <div style={{ fontSize: 10, color: T.muted, fontFamily: T.mono, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>Angle</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
                  {[
                    { id: "", label: "Angle auto" },
                    { id: "finance", label: "💰 Finance" },
                    { id: "environnement", label: "🌍 Environnement" },
                    { id: "geopolitique", label: "⚔️ Géopolitique" },
                    { id: "tech", label: "🔬 Tech/Science/Santé" },
                  ].map(a => (
                    <button key={a.id} onClick={() => { setFastAngle(a.id); setNewsAngle(a.id); }} style={{
                      padding: "6px 12px", background: fastAngle === a.id ? `linear-gradient(90deg, ${T.accentGlow}, ${T.accentDim})` : T.glassSolid,
                      color: fastAngle === a.id ? "#fff" : T.muted, border: `1px solid ${fastAngle === a.id ? T.accent : T.border}`,
                      borderRadius: 8, cursor: "pointer", fontSize: 11, fontWeight: fastAngle === a.id ? 700 : 500,
                    }}>{a.label}</button>
                  ))}
                </div>

                {fastLaunched ? (
                  <div style={{ padding: 14, background: `${T.green}18`, border: `1px solid ${T.green}55`, borderRadius: 10 }}>
                    <div style={{ fontSize: 13, color: T.green, fontWeight: 700, marginBottom: 4 }}>✓ C'est lancé !</div>
                    <div style={{ fontSize: 12, color: T.muted, lineHeight: 1.6 }}>
                      La vidéo se fabrique en fond (compte 2-4 min). Elle apparaîtra dans <b style={{ color: T.text }}>« À valider »</b> et tu recevras un mail. Tu peux fermer l'app.
                    </div>
                    <button onClick={() => { setFastLaunched(false); setFastTopic(""); setNewsTopics(null); }} style={{ marginTop: 10, padding: "6px 12px", background: "transparent", border: `1px solid ${T.border}`, borderRadius: 6, cursor: "pointer", fontSize: 11, color: T.muted }}>Produire une autre vidéo</button>
                  </div>
                ) : (
                  <>
                    {/* Option 1 : saisie libre du sujet */}
                    <div style={{ fontSize: 10, color: T.muted, fontFamily: T.mono, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>Ton sujet</div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                      <input
                        value={fastTopic}
                        onChange={e => setFastTopic(e.target.value)}
                        placeholder="Ex: la dette américaine, tensions Iran-Israël…"
                        style={{ flex: 1, minWidth: 220, background: T.bg0, border: `1px solid ${T.border}`, borderRadius: 8, padding: "11px 14px", color: T.text, fontSize: 14, fontFamily: T.sans, boxSizing: "border-box", outline: "none" }}
                      />
                      <button onClick={launchFastPipeline} disabled={fastLoading || !fastTopic.trim()} style={{
                        padding: "11px 20px", background: (fastLoading || !fastTopic.trim()) ? T.accentDim : T.accent,
                        color: "#fff", border: "none", borderRadius: 8, cursor: (fastLoading || !fastTopic.trim()) ? "not-allowed" : "pointer", fontWeight: 800, fontSize: 13, whiteSpace: "nowrap",
                      }}>{fastLoading ? "Lancement…" : "⚡ Produire"}</button>
                    </div>

                    {/* Option 2 : laisser Actu Crue proposer des sujets */}
                    <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 14 }}>
                      <div style={{ fontSize: 10, color: T.muted, fontFamily: T.mono, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>…ou choisis parmi des propositions d'actu</div>
                      <button onClick={() => fetchNews(false)} disabled={newsLoading} style={{
                        padding: "9px 16px", background: "transparent", color: T.accent, border: `1px solid ${T.accent}`,
                        borderRadius: 8, cursor: newsLoading ? "wait" : "pointer", fontWeight: 700, fontSize: 12,
                      }}>{newsLoading ? "Recherche en cours… (~20s)" : "🔍 Propose-moi des sujets du jour"}</button>
                      {newsError && <div style={{ marginTop: 8, fontSize: 11, color: T.red }}>{newsError}</div>}

                      {newsTopics && newsTopics.length > 0 && (
                        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                          {newsTopics.map((t, i) => (
                            <button key={i} onClick={() => { setFastTopic(t.actu); launchFastPipeline(t.actu); }} style={{
                              textAlign: "left", padding: 12, background: T.glassSolid, border: `1px solid ${T.border}`,
                              borderRadius: 10, cursor: "pointer",
                            }}>
                              <div style={{ fontSize: 13, fontWeight: 700, color: T.text, marginBottom: 3 }}>{t.titre_propose || t.actu}</div>
                              <div style={{ fontSize: 11, color: T.muted, lineHeight: 1.5 }}>{t.actu}</div>
                              <div style={{ fontSize: 10, color: T.accent, fontFamily: T.mono, marginTop: 6 }}>⚡ Cliquer = produire cette vidéo</div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
                {fastError && <div style={{ marginTop: 10, fontSize: 12, color: T.red }}>{fastError}</div>}
              </div>

            </div>
          )}

          {/* ── SETTINGS ── */}
          {view === "settings" && (
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Paramètres</h2>
              <p style={{ color: T.muted, fontSize: 13, marginBottom: 28 }}>Configure tes clés et notifications.</p>

              {/* EMAIL SECTION */}
              <div style={{ background: T.glassSolid, border: `1px solid ${T.border}`, borderRadius: 10, padding: 24, marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontFamily: T.mono, color: T.accent, marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                  ◈ Email de notification
                </div>
                <p style={{ fontSize: 12, color: T.muted, marginBottom: 16, lineHeight: 1.7 }}>
                  L'adresse à laquelle tu reçois l'alerte quand tes vidéos du jour sont prêtes à valider. Utilise le bouton de test ci-dessous pour vérifier la réception.
                </p>
                <div style={{ display: "flex", gap: 10 }}>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="ton@email.com"
                    style={{
                      flex: 1, background: T.bg0, border: `1px solid ${T.border}`,
                      borderRadius: 6, padding: "10px 14px", color: T.text, fontSize: 13,
                      fontFamily: T.sans, outline: "none",
                    }}
                  />
                  <button onClick={() => { if (email.includes("@")) setSavedEmail(email); }} style={{
                    padding: "10px 20px", background: T.accent, color: T.bg0,
                    border: "none", borderRadius: 6, cursor: "pointer",
                    fontWeight: 700, fontSize: 13, fontFamily: T.mono,
                  }}>
                    SAUVEGARDER
                  </button>
                </div>
                {savedEmail && (
                  <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: T.green }} />
                    <span style={{ fontSize: 12, color: T.green, fontFamily: T.mono }}>Notifications → {savedEmail}</span>
                  </div>
                )}
                {savedEmail && (
                  <div style={{ marginTop: 14 }}>
                    <button onClick={sendTestEmail} disabled={testEmailSending} style={{
                      padding: "9px 16px", background: testEmailSending ? T.accentDim : "transparent",
                      color: T.accent, border: `1px solid ${T.accent}`, borderRadius: 8,
                      cursor: testEmailSending ? "not-allowed" : "pointer", fontSize: 12, fontWeight: 700,
                    }}>
                      {testEmailSending ? "Envoi…" : "📧 M'envoyer un mail de test"}
                    </button>
                    {testEmailResult && (
                      <div style={{ marginTop: 10, fontSize: 12, lineHeight: 1.6,
                        color: /✓/.test(testEmailResult) ? T.green : T.red }}>{testEmailResult}</div>
                    )}
                    <div style={{ marginTop: 8, fontSize: 10, color: T.muted, lineHeight: 1.5 }}>
                      Vérifie que l'envoi automatique marche (nécessite RESEND_API_KEY dans Netlify). Ce mail arrivera aussi sur ton iPhone via ta boîte mail.
                    </div>
                  </div>
                )}
              </div>

              {/* VOICE ID SECTION */}
              <div style={{ background: T.glassSolid, border: `1px solid ${T.border}`, borderRadius: 10, padding: 24, marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontFamily: T.mono, color: T.accent, marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                  ◈ Voix off — Voice ID ElevenLabs
                </div>
                <p style={{ fontSize: 12, color: T.muted, marginBottom: 16, lineHeight: 1.7 }}>
                  Change la voix de narration sans repasser par Netlify. Récupère un Voice ID dans ElevenLabs (Voice Library → choisis une voix française → "ID" ou "Copy Voice ID") et colle-le ici.
                </p>
                <div style={{ display: "flex", gap: 10 }}>
                  <input
                    type="text"
                    value={voiceIdInput}
                    onChange={e => { setVoiceIdInput(e.target.value); setVoiceSaved(false); }}
                    placeholder="Voice ID (ex: KGV4bLP8m7z8zXo2kC2X)"
                    style={{
                      flex: 1, background: T.bg0, border: `1px solid ${T.border}`,
                      borderRadius: 6, padding: "10px 14px", color: T.text, fontSize: 13,
                      fontFamily: T.mono, outline: "none",
                    }}
                  />
                  <button onClick={() => { if (voiceIdInput.trim()) { setVoiceId(voiceIdInput.trim()); setVoiceSaved(true); } }} style={{
                    padding: "10px 20px", background: T.accent, color: T.bg0,
                    border: "none", borderRadius: 6, cursor: "pointer",
                    fontWeight: 700, fontSize: 13, fontFamily: T.mono,
                  }}>
                    APPLIQUER
                  </button>
                </div>
                <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: voiceSaved ? T.green : T.muted }} />
                  <span style={{ fontSize: 12, color: voiceSaved ? T.green : T.muted, fontFamily: T.mono }}>
                    {voiceSaved ? "Voix mise à jour ✓" : (voiceId.trim() ? `Voix forcée : ${voiceId}` : "Voix : celle de Netlify (par défaut)")}
                  </span>
                </div>
                <div style={{ marginTop: 12, padding: 10, background: `${T.blue}11`, borderRadius: 6, fontSize: 11, color: T.muted, lineHeight: 1.6 }}>
                  Laisse vide pour utiliser la voix configurée dans Netlify (ELEVENLABS_VOICE_ID) — c'est la source de vérité. Ne renseigne un ID ici que pour forcer une autre voix le temps d'un test.
                </div>
              </div>

              {/* YOUTUBE CONNEXION (OAuth) */}
              <div style={{ background: T.glassSolid, border: `1px solid ${T.border}`, borderRadius: 10, padding: 24, marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontFamily: T.mono, color: T.accent, marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                  ◈ Publication YouTube (connexion)
                </div>
                <p style={{ fontSize: 12, color: T.muted, marginBottom: 16, lineHeight: 1.7 }}>
                  Relie ta chaîne pour publier depuis Actu Crue. La vidéo sera envoyée en privé + planifiée (tu la passes en public dans Studio tant que l'app n'est pas validée par Google).
                </p>

                {/* État de connexion */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%",
                    background: ytChecking ? T.muted : ytConnected ? T.green : (ytReason === "expired" ? T.blue : T.red),
                    boxShadow: ytConnected ? `0 0 8px ${T.green}` : "none" }} />
                  <span style={{ fontSize: 12, fontFamily: T.mono, color: ytChecking ? T.muted : ytConnected ? T.green : (ytReason === "expired" ? T.blue : T.red) }}>
                    {ytChecking ? "Vérification…"
                      : ytConnected ? "YouTube connecté ✓"
                      : ytReason === "expired" ? "Connexion expirée (à renouveler)"
                      : ytReason === "no_config" ? "OAuth non configuré sur Netlify"
                      : "Non connecté"}
                  </span>
                  <button onClick={checkYouTube} style={{
                    marginLeft: "auto", padding: "4px 10px", background: "transparent",
                    border: `1px solid ${T.border}`, borderRadius: 6, cursor: "pointer",
                    fontSize: 10, fontFamily: T.mono, color: T.muted,
                  }}>Rafraîchir</button>
                </div>

                {/* Chaîne liée — pour vérifier qu'on publie bien sur Actu Crue */}
                {ytConnected && ytChannel && (
                  <div style={{
                    marginBottom: 16, padding: 10, borderRadius: 8,
                    background: /actu\s*crue/i.test(ytChannel.title) ? `${T.green}12` : `${T.red}14`,
                    border: `1px solid ${/actu\s*crue/i.test(ytChannel.title) ? T.green : T.red}55`,
                  }}>
                    <div style={{ fontSize: 12, color: T.text }}>
                      Chaîne liée : <strong style={{ color: /actu\s*crue/i.test(ytChannel.title) ? T.green : T.red }}>{ytChannel.title}</strong>
                    </div>
                    {!/actu\s*crue/i.test(ytChannel.title) && (
                      <div style={{ fontSize: 11, color: T.muted, marginTop: 6, lineHeight: 1.6 }}>
                        ⚠️ Ce n'est PAS Actu Crue. Clique "Reconnecter", puis sur l'écran Google <strong style={{ color: T.text }}>choisis bien la chaîne Actu Crue</strong> (pas ta chaîne personnelle).
                      </div>
                    )}
                  </div>
                )}

                <a href="/api/youtube-connect" style={{
                  display: "inline-block", padding: "11px 22px",
                  background: ytConnected ? "transparent" : T.accent,
                  color: ytConnected ? T.accent : "#fff",
                  border: `1px solid ${T.accent}`,
                  borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 13,
                  textDecoration: "none",
                }}>
                  {ytConnected ? "Reconnecter" : "Connecter YouTube"}
                </a>

                {ytReason === "expired" && (
                  <div style={{ marginTop: 14, padding: 10, background: `${T.blue}11`, borderRadius: 6, fontSize: 11, color: T.muted, lineHeight: 1.6 }}>
                    En mode test Google, l'accès expire tous les 7 jours. Reclique "Reconnecter" pour renouveler — instantané, un simple clic sur ton compte.
                  </div>
                )}
              </div>

            </div>
          )}

        </main>
      </div>
      </div>
    </div>
  );
}
