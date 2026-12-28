import { useEffect, useMemo, useRef, useState } from "react";
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileDown,
  Globe,
  Image as ImageIcon,
  Images,
  LayoutGrid,
  List,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Send,
  Settings,
  Tag,
  Trash2,
  Upload,
  User,
  Video,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { auth, db } from "./firebase";
import { initialAchievements } from "./data/initialAchievements";
import { compressImageToBase64 } from "./utils/imageCompress";

const APP_MODE = import.meta.env.VITE_APP_MODE || "public";

const I18N = {
  mn: {
    brandFirst: "О.",
    brandLast: "ЧИНГҮҮН",
    navHome: "Нүүр",
    navAchievements: "Амжилтууд",
    navCollaborate: "Хамтрах",
    navAdmin: "Удирдлага",
    heroBtnCollab: "Хамтран ажиллах",
    heroBtnAll: "Бүх амжилт",
    soundOn: "Дуу нээх",
    soundOff: "Дуу хаах",
    statAch: "Бүртгэгдсэн амжилт",
    statYears: "Идэвхтэй он жилүүд",
    statCountries: "Олон улсын тайз",
    statCountriesVal: "4 улс",
    statTypes: "Эвент, тэмцээн, ТВ",
    statTypesVal: "8 төрөл",
    bioTitle: "Хувийн хэрэг ба товч танилцуулга",
    bioSub: "Сургууль, харьяалал болон уран бүтээлийн товч намтар",
    lblNameAge: "Овог, нэр / Нас",
    lblSchoolGrade: "Сургууль / Анги",
    lblAgency: "Агентлаг / Клуб",
    ageSuffix: "настай",
    galleryTitle: "Хувийн галерей",
    gallerySub: "Тайзны ард, бэлтгэл болон студийн хөрөг зургууд",
    featuredTitle: "Онцлох амжилтууд",
    featuredSub: "Дарж дотогш орон бүх мэдээлэл, зургийн цомог болон бичлэгийг үзнэ үү",
    viewAll: "Бүгдийг харах →",
    collabTitle: "Холбоо барих & Хамтран ажиллах",
    collabSub: "Эвент, тоглолт, брэнд хамтын ажиллагаа болон ТВ нэвтрүүлгийн урилгыг доорх сувгуудаар шууд холбогдон өгөх боломжтой.",
    ownPhone: "Өөрийн утас",
    parentPhone: "Эцэг эхийн утас",
    emailLbl: "И-мэйл",
    socialsLbl: "Сошиал хаягууд",
    sendProposalTitle: "Шууд санал илгээх",
    sentSuccess: "Таны санал амжилттай илгээгдлээ!",
    fName: "Таны нэр *",
    fOrg: "Байгууллага / Төсөл",
    fContact: "Утас эсвэл И-мэйл *",
    fType: "Хамтран ажиллах төрөл",
    fMsg: "Дэлгэрэнгүй мэдээлэл *",
    fSend: "Санал илгээх",
    fSending: "Илгээж байна...",
    achTitle: "Амжилтуудын цомог",
    achTotal: "Нийт",
    achFiltered: "Шүүсэн",
    searchPh: "Нэр, шагнал, байршлаар хайх...",
    allYears: "Бүх он",
    allScopes: "Бүх хамрах хүрээ",
    allTypes: "Бүх төрөл",
    detailsArrow: "Дэлгэрэнгүй →",
    backAll: "Бүх амжилт руу буцах",
    back: "Буцах",
    notFound: "Амжилт олдсонгүй.",
    verified: "Баталгаажсан",
    lblType: "Төрөл",
    lblDate: "Огноо",
    lblScope: "Хамрах хүрээ",
    lblAward: "Авсан шагнал / Үр дүн",
    lblLocation: "Байршил / Хаана болсон",
    lblCategory: "Ангилал / Чиглэл",
    lblNote: "Нэмэлт тайлбар, онцлог",
    noNote: "Нэмэлт тайлбар хараахан оруулаагүй байна.",
    watchLink: "Бичлэг / Холбоос үзэх",
    albumTitle: "Зургийн цомог",
    noPhotos: "Энэ амжилтад одоогоор зураг оруулаагүй байна.",
    footerText: "Очирпүрэвийн Чингүүн — Албан ёсны портфолио",
  },
  en: {
    brandFirst: "O.",
    brandLast: "CHINGUUN",
    navHome: "Home",
    navAchievements: "Achievements",
    navCollaborate: "Contact",
    navAdmin: "Admin",
    heroBtnCollab: "Collaborate",
    heroBtnAll: "All Achievements",
    soundOn: "Sound on",
    soundOff: "Mute",
    statAch: "Recorded achievements",
    statYears: "Active years",
    statCountries: "International stages",
    statCountriesVal: "4 countries",
    statTypes: "Events, contests, TV",
    statTypesVal: "8 types",
    bioTitle: "Profile & Biography",
    bioSub: "School, affiliation, and artistic summary",
    lblNameAge: "Full Name / Age",
    lblSchoolGrade: "School / Grade",
    lblAgency: "Agency / Club",
    ageSuffix: "y/o",
    galleryTitle: "Personal Gallery",
    gallerySub: "Studio portraits, rehearsal, and behind-the-scenes photos",
    featuredTitle: "Featured Achievements",
    featuredSub: "Click any card to view full details, photo gallery, and video",
    viewAll: "View all →",
    collabTitle: "Contact & Collaboration",
    collabSub: "Reach out directly for events, performances, brand collaborations, or TV invitations.",
    ownPhone: "Direct phone",
    parentPhone: "Parent phone",
    emailLbl: "Email",
    socialsLbl: "Social profiles",
    sendProposalTitle: "Send a Proposal",
    sentSuccess: "Your inquiry has been sent successfully!",
    fName: "Your name *",
    fOrg: "Organization / Project",
    fContact: "Phone or Email *",
    fType: "Collaboration type",
    fMsg: "Details *",
    fSend: "Send Inquiry",
    fSending: "Sending...",
    achTitle: "Achievements Archive",
    achTotal: "Total",
    achFiltered: "Filtered",
    searchPh: "Search by title, award, location...",
    allYears: "All years",
    allScopes: "All scopes",
    allTypes: "All types",
    detailsArrow: "Details →",
    backAll: "Back to achievements",
    back: "Back",
    notFound: "Achievement not found.",
    verified: "Verified",
    lblType: "Type",
    lblDate: "Date",
    lblScope: "Scope",
    lblAward: "Award / Result",
    lblLocation: "Location / Venue",
    lblCategory: "Category / Style",
    lblNote: "Notes & Highlights",
    noNote: "No additional notes yet.",
    watchLink: "Watch Video / Open Link",
    albumTitle: "Photo Gallery",
    noPhotos: "No photos uploaded for this achievement yet.",
    footerText: "Ochirpurev Chinguun — Official Portfolio",
  },
};

const CATEGORIES = [
  "Бүгд",
  "Үндэсний бүжиг",
  "Спорт бүжиг",
  "Олон улсын",
  "Урлаг / Бүжиг",
  "Тайз / Амбассадор",
  "Боловсрол",
];

const EVENT_TYPES = [
  "Тэмцээн / Уралдаан",
  "Эвент / Тоглолт",
  "Нэвтрүүлэг / ТВ",
  "Брэнд амбассадор",
  "Реклам / Зураг авалт",
  "Үзэсгэлэн / Наадам",
  "Сургалт / Семинар",
  "Бусад",
];

const SCOPES = [
  "Олон улсын",
  "Улсын хэмжээнд",
  "Нийслэлийн",
  "Дүүргийн",
  "Сургууль / Дотоод",
];

const DEFAULT_HERO = {
  badge: "14 настай • Монгол бүжигчин, тайзны уран бүтээлч",
  badgeEn: "",
  title: "Очирпүрэвийн",
  titleEn: "",
  highlight: "Чингүүн",
  highlightEn: "",
  subtitle:
    "Үндэсний бүжиг, бие биелгээ, спорт бүжиг (Стандарт, Латин Америк) болон олон улсын тайзны уралдаануудад Монголоо төлөөлөн оролцож, олон улсын алтан цом, гран-при хүртсэн залуу уран бүтээлч.",
  subtitleEn: "",
  tagTitle: "Олон улсын наадмын ялагч",
  tagTitleEn: "",
  tagSub: "БНСУ • Шанхай • Хөх хот • Бали",
  tagSubEn: "",
  heroImage: "",
  bannerVideoUrl: "",
};

const DEFAULT_PROFILE = {
  fullName: "Очирпүрэв Чингүүн",
  fullNameEn: "",
  age: "14",
  school: "—",
  schoolEn: "",
  grade: "—",
  agency: "—",
  agencyEn: "",
  phone: "",
  parentPhone: "",
  email: "",
  facebookUrl: "",
  tiktokUrl: "",
  instagramUrl: "",
  bio: "Үндэсний бүжиг, бие биелгээ, спорт бүжиг (Стандарт, Латин Америк) болон тайзны урлагаар тууштай хичээллэж, дотоод болон олон улсын уралдаан наадмуудад Монгол Улсаа төлөөлөн амжилттай оролцож буй сурагч.",
  bioEn: "",
  documentOrg: "МОНГОЛЫН СУРАГЧДЫН ХОЛБООНД",
  documentTitle: "СУРАГЧИЙН ХУВИЙН ХЭРЭГ, АМЖИЛТЫН ТОДОРХОЙЛОЛТ",
};

function pickLang(lang, mnVal, enVal) {
  if (lang === "en" && enVal && String(enVal).trim() !== "") return enVal;
  return mnVal || "";
}

function getImages(item) {
  if (Array.isArray(item.images) && item.images.length > 0) return item.images;
  if (item.imageUrl) return [item.imageUrl];
  return [];
}

function extractYouTubeId(url) {
  if (!url) return null;
  try {
    const trimmed = url.trim();
    const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/);
    if (shortMatch) return shortMatch[1];
    const shortsMatch = trimmed.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{6,})/);
    if (shortsMatch) return shortsMatch[1];
    const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
    if (watchMatch) return watchMatch[1];
    const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{6,})/);
    if (embedMatch) return embedMatch[1];
  } catch {
    return null;
  }
  return null;
}

function getYouTubeEmbedUrl(url) {
  const id = extractYouTubeId(url);
  return id ? `https://www.youtube.com/embed/${id}` : null;
}

function getScope(item) {
  if (item.scope) return item.scope;
  const text = `${item.title || ""} ${item.category || ""}`.toLowerCase();
  if (
    text.includes("олон улс") ||
    text.includes("оу-ын") ||
    text.includes("world") ||
    text.includes("kuace") ||
    text.includes("шанхай") ||
    text.includes("хөх хот") ||
    text.includes("бали")
  ) {
    return "Олон улсын";
  }
  if (text.includes("үндэсний") || text.includes("mongolia"))
    return "Улсын хэмжээнд";
  if (text.includes("уб хотын") || text.includes("нийслэл")) return "Нийслэлийн";
  if (text.includes("сбд") || text.includes("схд") || text.includes("дүүрэг"))
    return "Дүүргийн";
  return "Улсын хэмжээнд";
}

function HeroBgVideo({ videoUrl, lang }) {
  const t = I18N[lang];
  const videoId = extractYouTubeId(videoUrl);
  const playerRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const containerId = useMemo(
    () => `hero-yt-${videoId || "none"}`,
    [videoId]
  );

  useEffect(() => {
    if (!videoId) return;

    const initPlayer = () => {
      if (!window.YT || !window.YT.Player) return;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {}
      }
      const p = new window.YT.Player(containerId, {
        videoId,
        playerVars: {
          autoplay: 1,
          mute: 1,
          loop: 1,
          playlist: videoId,
          controls: 0,
          disablekb: 1,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          fs: 0,
          iv_load_policy: 3,
        },
        events: {
          onReady: (e) => {
            e.target.mute();
            e.target.playVideo();
          },
          onStateChange: (e) => {
            if (e.data === window.YT.PlayerState.ENDED) {
              e.target.playVideo();
            }
          },
        },
      });
      playerRef.current = p;
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      const existing = document.getElementById("yt-iframe-api");
      if (!existing) {
        const tag = document.createElement("script");
        tag.id = "yt-iframe-api";
        tag.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(tag);
      }
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === "function") prevReady();
        initPlayer();
      };
    }

    return () => {
      if (playerRef.current && typeof playerRef.current.destroy === "function") {
        try {
          playerRef.current.destroy();
        } catch {}
        playerRef.current = null;
      }
    };
  }, [videoId, containerId]);

  const toggleSound = () => {
    const p = playerRef.current;
    if (!p) return;
    if (muted) {
      p.unMute();
      p.setVolume(100);
      p.playVideo();
      setMuted(false);
    } else {
      p.mute();
      setMuted(true);
    }
  };

  if (!videoId) return null;

  return (
    <>
      <div className="hero-bg-video-wrap" aria-hidden="true">
        <div id={containerId} className="hero-bg-video" />
      </div>
      <button
        type="button"
        className="hero-sound-btn"
        onClick={toggleSound}
        aria-label={muted ? "Unmute background video" : "Mute background video"}
      >
        {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        <span>{muted ? t.soundOn : t.soundOff}</span>
      </button>
    </>
  );
}

function OfficialPdfDocument({ profile, hero, achievements }) {
  const intlCount = achievements.filter((a) => getScope(a) === "Олон улсын").length;
  const natCount = achievements.filter((a) => getScope(a) === "Улсын хэмжээнд").length;
  const today = new Date().toLocaleDateString("mn-MN");

  return (
    <div className="print-doc-paper">
      <div className="print-doc-header">
        <div className="print-doc-title-area">
          <div className="print-doc-org">
            {profile.documentOrg || DEFAULT_PROFILE.documentOrg}
          </div>
          <h1>{profile.documentTitle || DEFAULT_PROFILE.documentTitle}</h1>
          <div className="print-doc-info-grid">
            <div><strong>Овог, нэр:</strong> {profile.fullName}</div>
            <div><strong>Нас:</strong> {profile.age} настай</div>
            <div><strong>Сургууль:</strong> {profile.school}</div>
            <div><strong>Анги:</strong> {profile.grade}</div>
            <div><strong>Агентлаг / Клуб:</strong> {profile.agency}</div>
            <div><strong>Өөрийн утас:</strong> {profile.phone || "—"}</div>
            <div><strong>Эцэг эхийн утас:</strong> {profile.parentPhone || "—"}</div>
            <div><strong>И-мэйл:</strong> {profile.email || "—"}</div>
          </div>
        </div>

        {hero.heroImage ? (
          <img src={hero.heroImage} alt={profile.fullName} className="print-doc-photo" />
        ) : (
          <div className="print-doc-photo-placeholder">
            Цээж зураг<br />(Hero хэсгээс оруулна)
          </div>
        )}
      </div>

      {profile.bio && (
        <p className="print-doc-bio">
          <strong>Товч танилцуулга: </strong>
          {profile.bio}
        </p>
      )}

      <div className="print-doc-summary">
        <div><strong>Нийт амжилт:</strong> {achievements.length}</div>
        <div><strong>Олон улсын:</strong> {intlCount}</div>
        <div><strong>Улсын хэмжээнд:</strong> {natCount}</div>
        <div><strong>Огноо:</strong> {today}</div>
      </div>

      <table className="print-doc-table">
        <thead>
          <tr>
            <th style={{ width: 34 }}>№</th>
            <th style={{ width: 78 }}>Огноо</th>
            <th style={{ width: 112 }}>Төрөл</th>
            <th style={{ width: 92 }}>Хамрах хүрээ</th>
            <th>Тэмцээн, наадам / Эвентийн нэр</th>
            <th style={{ width: 135 }}>Авсан шагнал</th>
          </tr>
        </thead>
        <tbody>
          {achievements.map((item, idx) => (
            <tr key={item.id || idx}>
              <td>{idx + 1}</td>
              <td>{item.eventDate || `${item.year} он`}</td>
              <td>{item.eventType || "Тэмцээн / Уралдаан"}</td>
              <td>{getScope(item)}</td>
              <td>
                <strong>{item.title}</strong>
                {item.type && item.type !== "—" ? ` (${item.type})` : ""}
                {item.location ? ` — ${item.location}` : ""}
              </td>
              <td><strong>{item.award}</strong></td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="print-doc-footer">
        <div>Тодорхойлолт гаргасан: ______________________</div>
        <div>Баталгаажуулсан огноо: {today}</div>
      </div>
    </div>
  );
}

function Navbar({ lang, setLang }) {
  const t = I18N[lang];
  return (
    <header className="nav no-print">
      <div className="container nav-inner">
        <Link to="/" className="brand">
          {t.brandFirst}<span>{t.brandLast}</span>
        </Link>
        <nav className="nav-links">
          {APP_MODE === "admin" ? (
            <>
              <Link to="/">{t.navAdmin}</Link>
              <Link to="/preview">{t.navHome}</Link>
              <Link to="/achievements">{t.navAchievements}</Link>
              <span className="pill pill-gold">Admin</span>
            </>
          ) : (
            <>
              <Link to="/">{t.navHome}</Link>
              <Link to="/achievements">{t.navAchievements}</Link>
              <a href="/#collaborate" className="btn btn-primary btn-sm">
                {t.navCollaborate}
              </a>
            </>
          )}
          <div className="lang-toggle" aria-label="Language switch">
            <button
              type="button"
              className={lang === "mn" ? "active" : ""}
              onClick={() => setLang("mn")}
            >
              MN
            </button>
            <button
              type="button"
              className={lang === "en" ? "active" : ""}
              onClick={() => setLang("en")}
            >
              EN
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}

/* ================= PUBLIC HERO + PORTFOLIO ================= */
function PortfolioHome({ achievements, hero, profile, gallery, lang }) {
  const t = I18N[lang];
  const navigate = useNavigate();
  const [lightbox, setLightbox] = useState(null);
  const [form, setForm] = useState({
    name: "",
    organization: "",
    contact: "",
    type: "Эвент / Тоглолт",
    message: "",
  });
  const [sending, setSending] = useState(false);
  const [sentOk, setSentOk] = useState(false);

  const featured = useMemo(
    () =>
      achievements
        .filter(
          (a) =>
            (a.award || "").includes("Гран-при") ||
            (a.award || "").includes("Алтан цом") ||
            (a.award || "").includes("титэм") ||
            (a.award || "").includes("Ялагчийн")
        )
        .slice(0, 4),
    [achievements]
  );

  const handleInquiry = async (e) => {
    e.preventDefault();
    if (!form.name || !form.contact || !form.message) return;
    setSending(true);
    try {
      await addDoc(collection(db, "inquiries"), {
        ...form,
        status: "Шинэ",
        createdAt: serverTimestamp(),
      });
      setSentOk(true);
      setForm({
        name: "",
        organization: "",
        contact: "",
        type: "Эвент / Тоглолт",
        message: "",
      });
    } catch (err) {
      alert("Илгээхэд алдаа гарлаа: " + err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <section className="hero">
        <HeroBgVideo videoUrl={hero.bannerVideoUrl} lang={lang} />
        <div className="hero-overlay" />

        <div className="container">
          <div className={`hero-grid ${hero.heroImage ? "has-portrait" : ""}`}>
            <div className="hero-content">
              <span className="badge">
                <Award size={14} /> {pickLang(lang, hero.badge, hero.badgeEn)}
              </span>
              <h1>
                {pickLang(lang, hero.title, hero.titleEn)}{" "}
                <span style={{ color: "var(--gold)" }}>
                  {pickLang(lang, hero.highlight, hero.highlightEn)}
                </span>
              </h1>
              <p>{pickLang(lang, hero.subtitle, hero.subtitleEn)}</p>

              <div className="hero-actions">
                <a href="#collaborate" className="btn btn-primary">
                  <Send size={16} /> {t.heroBtnCollab}
                </a>
                <Link to="/achievements" className="btn btn-outline">
                  <Award size={16} /> {t.heroBtnAll} ({achievements.length})
                </Link>
              </div>

              <div className="stat-grid">
                <div className="stat">
                  <strong>{achievements.length}+</strong>
                  <span>{t.statAch}</span>
                </div>
                <div className="stat">
                  <strong>2023–2026</strong>
                  <span>{t.statYears}</span>
                </div>
                <div className="stat">
                  <strong>{t.statCountriesVal}</strong>
                  <span>{t.statCountries}</span>
                </div>
                <div className="stat">
                  <strong>{t.statTypesVal}</strong>
                  <span>{t.statTypes}</span>
                </div>
              </div>
            </div>

            {hero.heroImage && (
              <div className="hero-portrait-card">
                <img
                  src={hero.heroImage}
                  alt={pickLang(lang, hero.highlight, hero.highlightEn)}
                  className="hero-portrait-img"
                />
                {(hero.tagTitle || hero.tagSub) && (
                  <div className="hero-portrait-caption">
                    {hero.tagTitle && (
                      <strong>{pickLang(lang, hero.tagTitle, hero.tagTitleEn)}</strong>
                    )}
                    {hero.tagSub && (
                      <span>{pickLang(lang, hero.tagSub, hero.tagSubEn)}</span>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">{t.bioTitle}</h2>
          <p className="section-sub">{t.bioSub}</p>
          <div className="card">
            <div className="grid-3" style={{ marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{t.lblNameAge}</div>
                <strong>
                  {pickLang(lang, profile.fullName, profile.fullNameEn)} ({profile.age} {t.ageSuffix})
                </strong>
              </div>
              <div>
                <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{t.lblSchoolGrade}</div>
                <strong>
                  {pickLang(lang, profile.school, profile.schoolEn)} • {profile.grade}
                </strong>
              </div>
              <div>
                <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{t.lblAgency}</div>
                <strong>{pickLang(lang, profile.agency, profile.agencyEn)}</strong>
              </div>
            </div>
            <p style={{ color: "#e5e7eb" }}>{pickLang(lang, profile.bio, profile.bioEn)}</p>
          </div>
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="section" style={{ borderTop: "1px solid var(--border)" }}>
          <div className="container">
            <h2 className="section-title">{t.galleryTitle}</h2>
            <p className="section-sub">{t.gallerySub}</p>
            <div className="personal-gallery-grid">
              {gallery.map((src, idx) => (
                <img
                  key={idx}
                  src={src}
                  alt={`${profile.fullName} gallery ${idx + 1}`}
                  className="personal-gallery-card"
                  loading="lazy"
                  onClick={() => setLightbox(src)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section" style={{ borderTop: "1px solid var(--border)" }}>
        <div className="container">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 20,
            }}
          >
            <div>
              <h2 className="section-title">{t.featuredTitle}</h2>
              <p className="section-sub" style={{ marginBottom: 0 }}>
                {t.featuredSub}
              </p>
            </div>
            <Link to="/achievements" className="btn btn-outline btn-sm">
              {t.viewAll}
            </Link>
          </div>
          <div className="grid-2">
            {featured.map((item) => {
              const imgs = getImages(item);
              return (
                <div
                  key={item.id}
                  className="card card-clickable"
                  onClick={() => navigate(`/achievements/${item.id}`)}
                >
                  {imgs[0] && (
                    <img src={imgs[0]} alt={item.title} className="ach-img" loading="lazy" />
                  )}
                  <div className="meta-row">
                    <span className="pill pill-gold">{item.eventDate || item.year}</span>
                    <span className="pill">{getScope(item)}</span>
                    <span className="pill">{item.eventType || "Тэмцээн / Уралдаан"}</span>
                  </div>
                  <h3>{pickLang(lang, item.title, item.titleEn)}</h3>
                  <p style={{ color: "var(--gold)", fontWeight: 600 }}>
                    {pickLang(lang, item.award, item.awardEn)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="collaborate"
        className="section"
        style={{ borderTop: "1px solid var(--border)" }}
      >
        <div className="container">
          <div className="grid-2">
            <div>
              <h2 className="section-title">{t.collabTitle}</h2>
              <p className="section-sub">{t.collabSub}</p>

              <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {profile.phone && (
                    <a
                      href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                      className="btn btn-outline"
                      style={{ justifyContent: "flex-start" }}
                    >
                      <Phone size={16} color="var(--gold)" />
                      <span>{t.ownPhone}: <strong>{profile.phone}</strong></span>
                    </a>
                  )}

                  {profile.parentPhone && (
                    <a
                      href={`tel:${profile.parentPhone.replace(/\s+/g, "")}`}
                      className="btn btn-outline"
                      style={{ justifyContent: "flex-start" }}
                    >
                      <Phone size={16} color="var(--gold)" />
                      <span>{t.parentPhone}: <strong>{profile.parentPhone}</strong></span>
                    </a>
                  )}

                  {profile.email && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "10px 14px",
                        borderRadius: 11,
                        background: "var(--bg-soft)",
                        border: "1px solid var(--border)",
                        fontSize: "0.93rem",
                      }}
                    >
                      <Mail size={16} color="var(--gold)" />
                      <span>{t.emailLbl}: <strong>{profile.email}</strong></span>
                    </div>
                  )}
                </div>

                {(profile.facebookUrl || profile.instagramUrl || profile.tiktokUrl) && (
                  <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                    <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginBottom: 8 }}>
                      {t.socialsLbl}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {profile.facebookUrl && (
                        <a
                          href={profile.facebookUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline btn-sm"
                        >
                          <ExternalLink size={14} /> Facebook
                        </a>
                      )}
                      {profile.instagramUrl && (
                        <a
                          href={profile.instagramUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline btn-sm"
                        >
                          <ExternalLink size={14} /> Instagram
                        </a>
                      )}
                      {profile.tiktokUrl && (
                        <a
                          href={profile.tiktokUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline btn-sm"
                        >
                          <ExternalLink size={14} /> TikTok
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {!profile.phone &&
                  !profile.parentPhone &&
                  !profile.email &&
                  !profile.facebookUrl &&
                  !profile.instagramUrl &&
                  !profile.tiktokUrl && (
                    <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
                      Admin хэсгийн <strong>"Хувийн хэрэг / Холбоо барих"</strong> цэснээс утас, и-мэйл
                      болон FB / IG / TikTok линкээ оруулна уу.
                    </p>
                  )}
              </div>
            </div>

            <form className="card" onSubmit={handleInquiry}>
              {sentOk && (
                <div
                  className="pill pill-ok"
                  style={{ width: "100%", padding: 10, marginBottom: 14, borderRadius: 10 }}
                >
                  {t.sentSuccess}
                </div>
              )}
              <h3 style={{ marginBottom: 12 }}>{t.sendProposalTitle}</h3>
              <div className="field">
                <label>{t.fName}</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>{t.fOrg}</label>
                <input
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                />
              </div>
              <div className="field">
                <label>{t.fContact}</label>
                <input
                  required
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                />
              </div>
              <div className="field">
                <label>{t.fType}</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option>Эвент / Тоглолт</option>
                  <option>Реклам / Брэнд амбассадор</option>
                  <option>Нэвтрүүлэг / ТВ</option>
                  <option>Уран бүтээл / Клип</option>
                  <option>Бусад</option>
                </select>
              </div>
              <div className="field">
                <label>{t.fMsg}</label>
                <textarea
                  required
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>
              <button disabled={sending} className="btn btn-primary" style={{ width: "100%" }}>
                <Send size={16} /> {sending ? t.fSending : t.fSend}
              </button>
            </form>
          </div>
        </div>
      </section>

      {lightbox && (
        <div className="modal-backdrop" onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="Gallery zoom" className="lightbox-img" />
        </div>
      )}
    </>
  );
}

/* ================= ACHIEVEMENTS LIST ================= */
function AchievementsPage({ achievements, lang }) {
  const t = I18N[lang];
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("Бүгд");
  const [scope, setScope] = useState("Бүгд");
  const [eventType, setEventType] = useState("Бүгд");
  const [viewMode, setViewMode] = useState("card");

  const years = ["Бүгд", "2026", "2025", "2024", "2023"];

  const filtered = useMemo(() => {
    return achievements.filter((item) => {
      const matchYear = year === "Бүгд" || String(item.year) === year;
      const matchScope = scope === "Бүгд" || getScope(item) === scope;
      const matchType =
        eventType === "Бүгд" ||
        (item.eventType || "Тэмцээн / Уралдаан") === eventType;
      const q = search.toLowerCase();
      const matchQ =
        !q ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.titleEn || "").toLowerCase().includes(q) ||
        (item.award || "").toLowerCase().includes(q) ||
        (item.awardEn || "").toLowerCase().includes(q) ||
        (item.location || "").toLowerCase().includes(q);
      return matchYear && matchScope && matchType && matchQ;
    });
  }, [achievements, search, year, scope, eventType]);

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">{t.achTitle}</h1>
        <p className="section-sub">
          {t.achTotal} {achievements.length} • {t.achFiltered}: {filtered.length}
        </p>

        <div className="filters">
          <input
            placeholder={t.searchPh}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            {years.map((y) => (
              <option key={y} value={y}>
                {y === "Бүгд" ? t.allYears : `${y}`}
              </option>
            ))}
          </select>
          <select value={scope} onChange={(e) => setScope(e.target.value)}>
            <option value="Бүгд">{t.allScopes}</option>
            {SCOPES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={eventType} onChange={(e) => setEventType(e.target.value)}>
            <option value="Бүгд">{t.allTypes}</option>
            {EVENT_TYPES.map((tItem) => (
              <option key={tItem} value={tItem}>{tItem}</option>
            ))}
          </select>
          <div className="view-toggle">
            <button
              className={viewMode === "card" ? "active" : ""}
              onClick={() => setViewMode("card")}
              type="button"
            >
              <LayoutGrid size={15} /> Card
            </button>
            <button
              className={viewMode === "list" ? "active" : ""}
              onClick={() => setViewMode("list")}
              type="button"
            >
              <List size={15} /> List
            </button>
          </div>
        </div>

        {viewMode === "card" ? (
          <div className="grid-3">
            {filtered.map((item) => {
              const imgs = getImages(item);
              return (
                <div
                  key={item.id}
                  className="card card-clickable"
                  onClick={() => navigate(`/achievements/${item.id}`)}
                >
                  {imgs[0] ? (
                    <img src={imgs[0]} alt={item.title} className="ach-img" loading="lazy" />
                  ) : (
                    <div
                      className="ach-img"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--muted)",
                      }}
                    >
                      <ImageIcon size={28} />
                    </div>
                  )}
                  <div className="meta-row">
                    <span className="pill pill-gold">{item.eventDate || item.year}</span>
                    <span className="pill">{getScope(item)}</span>
                    <span className="pill">{item.eventType || "Тэмцээн / Уралдаан"}</span>
                  </div>
                  <h3>{pickLang(lang, item.title, item.titleEn)}</h3>
                  <p style={{ color: "var(--gold)", fontWeight: 600 }}>
                    {pickLang(lang, item.award, item.awardEn)}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="list-stack">
            {filtered.map((item) => {
              const imgs = getImages(item);
              return (
                <div
                  key={item.id}
                  className="list-item"
                  onClick={() => navigate(`/achievements/${item.id}`)}
                >
                  {imgs[0] ? (
                    <img src={imgs[0]} alt={item.title} className="list-thumb" loading="lazy" />
                  ) : (
                    <div className="list-thumb">
                      <ImageIcon size={22} />
                    </div>
                  )}
                  <div style={{ flex: 1 }}>
                    <div className="meta-row" style={{ marginBottom: 4 }}>
                      <span className="pill pill-gold">{item.eventDate || item.year}</span>
                      <span className="pill">{getScope(item)}</span>
                      <span className="pill">{item.eventType || "Тэмцээн / Уралдаан"}</span>
                    </div>
                    <h3 style={{ fontSize: "1rem", marginBottom: 2 }}>
                      {pickLang(lang, item.title, item.titleEn)}
                    </h3>
                    <span style={{ color: "var(--gold)", fontWeight: 600, fontSize: "0.9rem" }}>
                      {pickLang(lang, item.award, item.awardEn)}
                    </span>
                  </div>
                  <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
                    {t.detailsArrow}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

/* ================= ACHIEVEMENT DETAIL ================= */
function AchievementDetail({ achievements, lang }) {
  const t = I18N[lang];
  const { id } = useParams();
  const [lightbox, setLightbox] = useState(null);
  const item = achievements.find((a) => a.id === id);

  if (!item) {
    return (
      <section className="section">
        <div className="container">
          <Link to="/achievements" className="btn btn-outline btn-sm" style={{ marginBottom: 16 }}>
            <ArrowLeft size={15} /> {t.back}
          </Link>
          <div className="card">{t.notFound}</div>
        </div>
      </section>
    );
  }

  const imgs = getImages(item);
  const embedUrl = getYouTubeEmbedUrl(item.link);

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 920 }}>
        <Link to="/achievements" className="btn btn-outline btn-sm" style={{ marginBottom: 18 }}>
          <ArrowLeft size={15} /> {t.backAll}
        </Link>

        <div className="card">
          <div className="meta-row">
            <span className="pill pill-gold">{item.eventType || "Тэмцээн / Уралдаан"}</span>
            <span className="pill">{getScope(item)}</span>
            {item.verified && (
              <span className="pill pill-ok">
                <CheckCircle2 size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
                {t.verified}
              </span>
            )}
          </div>

          <h1 style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.2rem)", marginBottom: 18 }}>
            {pickLang(lang, item.title, item.titleEn)}
          </h1>

          {embedUrl && (
            <div className="video-embed-wrap">
              <iframe
                src={embedUrl}
                title={item.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          <div className="grid-2" style={{ marginBottom: 20, gap: 12 }}>
            <div style={{ background: "var(--bg-soft)", padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 4 }}>
                <Tag size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
                {t.lblType}
              </div>
              <strong>{item.eventType || "Тэмцээн / Уралдаан"}</strong>
            </div>

            <div style={{ background: "var(--bg-soft)", padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 4 }}>
                <Calendar size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
                {t.lblDate}
              </div>
              <strong>{item.eventDate || `${item.year}`}</strong>
            </div>

            <div style={{ background: "var(--bg-soft)", padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 4 }}>
                <Globe size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
                {t.lblScope}
              </div>
              <strong>{getScope(item)}</strong>
            </div>

            <div style={{ background: "var(--bg-soft)", padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 4 }}>
                <Award size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
                {t.lblAward}
              </div>
              <strong style={{ color: "var(--gold)" }}>
                {pickLang(lang, item.award, item.awardEn)}
              </strong>
            </div>

            <div style={{ background: "var(--bg-soft)", padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 4 }}>
                <MapPin size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
                {t.lblLocation}
              </div>
              <strong>{pickLang(lang, item.location, item.locationEn) || "—"}</strong>
            </div>

            <div style={{ background: "var(--bg-soft)", padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 4 }}>
                {t.lblCategory}
              </div>
              <strong>
                {item.category}
                {item.type && item.type !== "—" ? ` • ${item.type}` : ""}
              </strong>
            </div>
          </div>

          <div style={{ background: "var(--bg-soft)", padding: 16, borderRadius: 12, marginBottom: 20 }}>
            <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginBottom: 6 }}>
              {t.lblNote}
            </div>
            <p style={{ color: "#e5e7eb" }}>
              {pickLang(lang, item.note, item.noteEn) || t.noNote}
            </p>
          </div>

          {item.link && !embedUrl && (
            <a
              href={item.link}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
              style={{ marginBottom: 22 }}
            >
              <Video size={17} /> {t.watchLink}
              <ExternalLink size={15} />
            </a>
          )}

          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 18 }}>
            <h3 style={{ marginBottom: 6 }}>{t.albumTitle} ({imgs.length}/5)</h3>
            {imgs.length === 0 ? (
              <p style={{ color: "var(--muted)" }}>{t.noPhotos}</p>
            ) : (
              <div className="gallery-grid">
                {imgs.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`${item.title} - ${idx + 1}`}
                    className="gallery-thumb"
                    loading="lazy"
                    onClick={() => setLightbox(src)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {lightbox && (
        <div className="modal-backdrop" onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="Zoom" className="lightbox-img" />
        </div>
      )}
    </section>
  );
}

/* ================= ADMIN PANEL ================= */
function AdminPanel({
  achievements,
  reloadAchievements,
  hero,
  reloadHero,
  profile,
  reloadProfile,
  gallery,
  reloadGallery,
}) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState("achievements");
  const [inquiries, setInquiries] = useState([]);
  const [editing, setEditing] = useState(null);
  const [editingHero, setEditingHero] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingGallery, setEditingGallery] = useState(false);
  const [previewPdf, setPreviewPdf] = useState(false);
  const [heroForm, setHeroForm] = useState(hero);
  const [profileForm, setProfileForm] = useState(profile);
  const [galleryForm, setGalleryForm] = useState(gallery);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const emptyForm = {
    eventType: "Тэмцээн / Уралдаан",
    title: "",
    titleEn: "",
    eventDate: "2026-12-28",
    year: 2026,
    scope: "Улсын хэмжээнд",
    location: "",
    locationEn: "",
    category: "Үндэсний бүжиг",
    type: "",
    award: "",
    awardEn: "",
    link: "",
    note: "",
    noteEn: "",
    images: [],
    verified: true,
  };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    setHeroForm(hero);
  }, [hero]);

  useEffect(() => {
    setProfileForm(profile);
  }, [profile]);

  useEffect(() => {
    setGalleryForm(gallery);
  }, [gallery]);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setChecking(false);
    });
  }, []);

  const loadInquiries = async () => {
    try {
      const q = query(collection(db, "inquiries"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      setInquiries(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch {
      const snap = await getDocs(collection(db, "inquiries"));
      setInquiries(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    }
  };

  useEffect(() => {
    if (user) loadInquiries();
  }, [user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      alert("Нэвтрэхэд алдаа гарлаа: " + err.message);
    }
  };

  const handleSeed27 = async () => {
    if (!window.confirm("Анхны 27 амжилтыг Firestore руу бүгдийг нь оруулах уу?")) return;
    setSeeding(true);
    try {
      const snap = await getDocs(collection(db, "achievements"));
      const existingKeys = new Set(
        snap.docs.map((d) => {
          const data = d.data();
          return `${data.year}-${(data.title || "").trim().toLowerCase()}`;
        })
      );

      for (const item of initialAchievements) {
        const key = `${item.year}-${(item.title || "").trim().toLowerCase()}`;
        if (existingKeys.has(key)) continue;
        const { id, ...rest } = item;
        await addDoc(collection(db, "achievements"), {
          ...rest,
          eventType: "Тэмцээн / Уралдаан",
          scope: getScope(rest),
          location: "",
          images: rest.imageUrl ? [rest.imageUrl] : [],
          createdAt: serverTimestamp(),
        });
      }
      await reloadAchievements();
      alert("Бүх амжилт Firestore руу амжилттай бүртгэгдлээ!");
    } catch (err) {
      alert("Алдаа: " + err.message);
    } finally {
      setSeeding(false);
    }
  };

  const handleMultiImagePick = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remaining = 5 - form.images.length;
    if (remaining <= 0) {
      alert("Нэг амжилтад дээд тал нь 5 зураг оруулах боломжтой.");
      return;
    }
    setUploadingImg(true);
    try {
      const toProcess = files.slice(0, remaining);
      const compressed = [];
      for (const f of toProcess) {
        const b64 = await compressImageToBase64(f, {
          maxWidth: 960,
          maxHeight: 960,
          quality: 0.72,
          maxBytes: 170000,
        });
        compressed.push(b64);
      }
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...compressed].slice(0, 5),
      }));
    } catch (err) {
      alert(err.message);
    } finally {
      setUploadingImg(false);
      e.target.value = "";
    }
  };

  const handlePersonalGalleryPick = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remaining = 12 - galleryForm.length;
    if (remaining <= 0) {
      alert("Хувийн галерейд дээд тал нь 12 зураг оруулах боломжтой.");
      return;
    }
    setUploadingImg(true);
    try {
      const toProcess = files.slice(0, remaining);
      const compressed = [];
      for (const f of toProcess) {
        const b64 = await compressImageToBase64(f, {
          maxWidth: 900,
          maxHeight: 1100,
          quality: 0.7,
          maxBytes: 140000,
        });
        compressed.push(b64);
      }
      setGalleryForm((prev) => [...prev, ...compressed].slice(0, 12));
    } catch (err) {
      alert(err.message);
    } finally {
      setUploadingImg(false);
      e.target.value = "";
    }
  };

  const handleSaveGallery = async (e) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, "site_settings", "gallery"), { images: galleryForm });
      await reloadGallery();
      setEditingGallery(false);
      alert("Хувийн галерей амжилттай хадгалагдлаа!");
    } catch (err) {
      alert("Хадгалахад алдаа гарлаа: " + err.message);
    }
  };

  const handleHeroImagePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const b64 = await compressImageToBase64(file, {
        maxWidth: 1100,
        maxHeight: 1300,
        quality: 0.8,
        maxBytes: 350000,
      });
      setHeroForm((prev) => ({ ...prev, heroImage: b64 }));
    } catch (err) {
      alert(err.message);
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveHero = async (e) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, "site_settings", "hero"), heroForm, { merge: true });
      await reloadHero();
      setEditingHero(false);
      alert("Hero нүүр хэсэг болон Showreel видео амжилттай шинэчлэгдлээ!");
    } catch (err) {
      alert("Алдаа: " + err.message);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, "site_settings", "profile"), profileForm, { merge: true });
      await reloadProfile();
      setEditingProfile(false);
      alert("Хувийн хэрэг болон холбоо барих мэдээлэл амжилттай хадгалагдлаа!");
    } catch (err) {
      alert("Алдаа: " + err.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const parsedYear = form.eventDate
        ? Number(form.eventDate.slice(0, 4))
        : Number(form.year);
      const payload = {
        eventType: form.eventType,
        title: form.title,
        titleEn: form.titleEn || "",
        eventDate: form.eventDate || "",
        year: parsedYear || 2026,
        scope: form.scope,
        location: form.location,
        locationEn: form.locationEn || "",
        category: form.category,
        type: form.type,
        award: form.award,
        awardEn: form.awardEn || "",
        link: form.link,
        note: form.note,
        noteEn: form.noteEn || "",
        images: form.images,
        imageUrl: form.images[0] || "",
        verified: !!form.verified,
      };
      if (editing && editing.id && !editing.id.startsWith("init-")) {
        await updateDoc(doc(db, "achievements", editing.id), payload);
      } else {
        await addDoc(collection(db, "achievements"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      setEditing(null);
      setForm(emptyForm);
      await reloadAchievements();
    } catch (err) {
      alert("Хадгалахад алдаа гарлаа: " + err.message);
    }
  };

  const handleDelete = async (item) => {
    if (item.id.startsWith("init-")) {
      alert("Эхлээд '27 амжилтыг Firestore руу оруулах' товч дарж хадгалаарай.");
      return;
    }
    if (!window.confirm(`"${item.title}" амжилтыг устгах уу?`)) return;
    await deleteDoc(doc(db, "achievements", item.id));
    await reloadAchievements();
  };

  if (checking) return <div className="container section">Шалгаж байна...</div>;

  if (!user) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 420 }}>
          <form className="card" onSubmit={handleLogin}>
            <h2 className="section-title" style={{ marginBottom: 6 }}>
              Admin нэвтрэх
            </h2>
            <p className="section-sub" style={{ fontSize: "0.9rem" }}>
              Амжилт бүртгэх, хувийн хэрэг засах болон албан ёсны PDF татахын тулд нэвтэрнэ үү.
            </p>
            <div className="field">
              <label>И-мэйл</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Нууц үг</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button className="btn btn-primary" style={{ width: "100%" }}>
              Нэвтрэх
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <>
      <div className="print-only-doc">
        <OfficialPdfDocument
          profile={profile}
          hero={hero}
          achievements={achievements}
        />
      </div>

      <section className="section no-print">
        <div className="container">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                className={`btn btn-sm ${tab === "achievements" ? "btn-primary" : "btn-outline"}`}
                onClick={() => setTab("achievements")}
              >
                Амжилтууд ({achievements.length})
              </button>
              <button
                className={`btn btn-sm ${tab === "inquiries" ? "btn-primary" : "btn-outline"}`}
                onClick={() => setTab("inquiries")}
              >
                Саналууд ({inquiries.length})
              </button>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn btn-outline btn-sm" onClick={() => setEditingGallery(true)}>
                <Images size={15} /> Хувийн галерей ({gallery.length}/12)
              </button>
              <button className="btn btn-outline btn-sm" onClick={() => setEditingProfile(true)}>
                <User size={15} /> Хувийн хэрэг / Холбоо барих
              </button>
              <button className="btn btn-outline btn-sm" onClick={() => setEditingHero(true)}>
                <Settings size={15} /> Hero нүүр & Баннер
              </button>
              <button className="btn btn-outline btn-sm" onClick={() => setPreviewPdf(true)}>
                <Eye size={15} /> PDF урьдчилж харах
              </button>
              <button className="btn btn-outline btn-sm" onClick={() => window.print()}>
                <FileDown size={15} /> PDF татах
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setForm(emptyForm);
                  setEditing({});
                }}
              >
                <Plus size={15} /> Шинэ эвент
              </button>
              <button className="btn btn-danger btn-sm" onClick={() => signOut(auth)}>
                <LogOut size={15} /> Гарах
              </button>
            </div>
          </div>

          {tab === "achievements" && (
            <>
              {achievements.some((a) => a.id.startsWith("init-")) && (
                <div
                  className="card"
                  style={{
                    marginBottom: 18,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 12,
                  }}
                >
                  <p>
                    Зарим анхны амжилт Firestore руу хараахан бүртгэгдээгүй байна. Доорх
                    товч дарж бүгдийг нь нэг дор хадгална уу (давхардахгүй).
                  </p>
                  <button disabled={seeding} className="btn btn-primary btn-sm" onClick={handleSeed27}>
                    <Upload size={15} /> {seeding ? "Хадгалж байна..." : "27 амжилтыг Firestore руу оруулах"}
                  </button>
                </div>
              )}

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Огноо</th>
                      <th>Төрөл</th>
                      <th>Хамрах хүрээ</th>
                      <th>Тэмцээн / Эвент</th>
                      <th>Шагнал</th>
                      <th>Зураг</th>
                      <th>Засах</th>
                    </tr>
                  </thead>
                  <tbody>
                    {achievements.map((item) => {
                      const imgs = getImages(item);
                      return (
                        <tr key={item.id}>
                          <td>{item.eventDate || item.year}</td>
                          <td>{item.eventType || "Тэмцээн / Уралдаан"}</td>
                          <td>{getScope(item)}</td>
                          <td>
                            <strong>{item.title}</strong>
                            {item.titleEn && (
                              <div style={{ fontSize: "0.78rem", color: "#93c5fd" }}>
                                EN: {item.titleEn}
                              </div>
                            )}
                          </td>
                          <td style={{ color: "var(--gold)" }}>
                            {item.award}
                            {item.awardEn && (
                              <div style={{ fontSize: "0.78rem", color: "#93c5fd" }}>
                                EN: {item.awardEn}
                              </div>
                            )}
                          </td>
                          <td>{imgs.length}/5</td>
                          <td>
                            <div style={{ display: "flex", gap: 6 }}>
                              <button
                                className="btn btn-outline btn-sm"
                                onClick={() => {
                                  setEditing(item);
                                  setForm({
                                    eventType: item.eventType || "Тэмцээн / Уралдаан",
                                    title: item.title || "",
                                    titleEn: item.titleEn || "",
                                    eventDate: item.eventDate || `${item.year}-01-01`,
                                    year: item.year,
                                    scope: getScope(item),
                                    location: item.location || "",
                                    locationEn: item.locationEn || "",
                                    category: item.category || "Үндэсний бүжиг",
                                    type: item.type || "",
                                    award: item.award || "",
                                    awardEn: item.awardEn || "",
                                    link: item.link || "",
                                    note: item.note || "",
                                    noteEn: item.noteEn || "",
                                    images: imgs,
                                    verified: !!item.verified,
                                  });
                                }}
                              >
                                <Pencil size={14} /> Edit
                              </button>
                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDelete(item)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === "inquiries" && (
            <div className="grid-2">
              {inquiries.length === 0 ? (
                <div className="card">Одоогоор хамтран ажиллах санал ирээгүй байна.</div>
              ) : (
                inquiries.map((inq) => (
                  <div key={inq.id} className="card">
                    <div className="meta-row">
                      <span className="pill pill-gold">{inq.type}</span>
                      {inq.organization && <span className="pill">{inq.organization}</span>}
                    </div>
                    <h3>{inq.name}</h3>
                    <p style={{ color: "var(--gold)", marginBottom: 8 }}>{inq.contact}</p>
                    <p>{inq.message}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {editingGallery && (
            <div className="modal-backdrop" onClick={() => setEditingGallery(false)}>
              <form
                className="modal"
                onClick={(e) => e.stopPropagation()}
                onSubmit={handleSaveGallery}
              >
                <h3 style={{ marginBottom: 8 }}>Хувийн галерей ({galleryForm.length}/12)</h3>
                <p style={{ fontSize: "0.86rem", color: "var(--muted)", marginBottom: 14 }}>
                  Студийн хөрөг, тайзны ард болон бэлтгэлийн үеийн зургуудаа энд нэмнэ үү.
                </p>
                <div className="field">
                  {galleryForm.length < 12 && (
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePersonalGalleryPick}
                    />
                  )}
                  {uploadingImg && (
                    <p style={{ fontSize: "0.82rem", marginTop: 4 }}>Зураг шахаж байна...</p>
                  )}
                  <div className="thumb-row" style={{ marginTop: 14 }}>
                    {galleryForm.map((src, i) => (
                      <div key={i} className="thumb-box">
                        <img src={src} alt="" />
                        <button
                          type="button"
                          className="thumb-remove"
                          onClick={() =>
                            setGalleryForm((prev) => prev.filter((_, idx) => idx !== i))
                          }
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                  <button type="button" className="btn btn-outline" onClick={() => setEditingGallery(false)}>
                    Болих
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Хадгалах
                  </button>
                </div>
              </form>
            </div>
          )}

          {previewPdf && (
            <div className="modal-backdrop" onClick={() => setPreviewPdf(false)}>
              <div
                className="modal"
                style={{ maxWidth: 880 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 14,
                  }}
                >
                  <h3>Албан ёсны PDF урьдчилж харах</h3>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-primary btn-sm" onClick={() => window.print()}>
                      <FileDown size={15} /> PDF татах / Хэвлэх
                    </button>
                    <button className="btn btn-outline btn-sm" onClick={() => setPreviewPdf(false)}>
                      Хаах
                    </button>
                  </div>
                </div>
                <OfficialPdfDocument
                  profile={profile}
                  hero={hero}
                  achievements={achievements}
                />
              </div>
            </div>
          )}

          {editingProfile && (
            <div className="modal-backdrop" onClick={() => setEditingProfile(false)}>
              <form
                className="modal"
                onClick={(e) => e.stopPropagation()}
                onSubmit={handleSaveProfile}
              >
                <h3 style={{ marginBottom: 14 }}>Хувийн хэрэг & Холбоо барих (MN / EN)</h3>
                <div className="field">
                  <label>Баримт бичгийн байгууллагын нэр (PDF дээд мөр)</label>
                  <input
                    value={profileForm.documentOrg}
                    onChange={(e) => setProfileForm({ ...profileForm, documentOrg: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Баримт бичгийн гарчиг (PDF)</label>
                  <input
                    value={profileForm.documentTitle}
                    onChange={(e) => setProfileForm({ ...profileForm, documentTitle: e.target.value })}
                  />
                </div>

                <div className="field-group-label">Монгол мэдээлэл (MN)</div>
                <div className="grid-2">
                  <div className="field">
                    <label>Овог, нэр (MN)</label>
                    <input
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Нас</label>
                    <input
                      value={profileForm.age}
                      onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>Сургууль (MN)</label>
                    <input
                      value={profileForm.school}
                      onChange={(e) => setProfileForm({ ...profileForm, school: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Анги</label>
                    <input
                      value={profileForm.grade}
                      onChange={(e) => setProfileForm({ ...profileForm, grade: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Агентлаг / Клуб (MN)</label>
                  <input
                    value={profileForm.agency}
                    onChange={(e) => setProfileForm({ ...profileForm, agency: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Товч намтар / Танилцуулга (MN)</label>
                  <textarea
                    rows={3}
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  />
                </div>

                <div className="field-group-label">Англи орчуулга (EN — заавал биш)</div>
                <div className="field">
                  <label>Full Name (EN)</label>
                  <input
                    placeholder="Ochirpurev Chinguun"
                    value={profileForm.fullNameEn || ""}
                    onChange={(e) => setProfileForm({ ...profileForm, fullNameEn: e.target.value })}
                  />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>School (EN)</label>
                    <input
                      value={profileForm.schoolEn || ""}
                      onChange={(e) => setProfileForm({ ...profileForm, schoolEn: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Agency / Club (EN)</label>
                    <input
                      value={profileForm.agencyEn || ""}
                      onChange={(e) => setProfileForm({ ...profileForm, agencyEn: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Biography (EN)</label>
                  <textarea
                    rows={3}
                    value={profileForm.bioEn || ""}
                    onChange={(e) => setProfileForm({ ...profileForm, bioEn: e.target.value })}
                  />
                </div>

                <div className="field-group-label">Холбоо барих</div>
                <div className="grid-2">
                  <div className="field">
                    <label>1. Өөрийн утас (шууд залгана)</label>
                    <input
                      placeholder="99xxxxxx"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>2. Эцэг эхийн утас (шууд залгана)</label>
                    <input
                      placeholder="99xxxxxx"
                      value={profileForm.parentPhone}
                      onChange={(e) => setProfileForm({ ...profileForm, parentPhone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field">
                  <label>И-мэйл хаяг</label>
                  <input
                    placeholder="example@gmail.com"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Facebook профайл линк</label>
                  <input
                    placeholder="https://www.facebook.com/..."
                    value={profileForm.facebookUrl}
                    onChange={(e) => setProfileForm({ ...profileForm, facebookUrl: e.target.value })}
                  />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>Instagram профайл линк</label>
                    <input
                      placeholder="https://www.instagram.com/..."
                      value={profileForm.instagramUrl}
                      onChange={(e) => setProfileForm({ ...profileForm, instagramUrl: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>TikTok профайл линк</label>
                    <input
                      placeholder="https://www.tiktok.com/@..."
                      value={profileForm.tiktokUrl}
                      onChange={(e) => setProfileForm({ ...profileForm, tiktokUrl: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                  <button type="button" className="btn btn-outline" onClick={() => setEditingProfile(false)}>
                    Болих
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Хадгалах
                  </button>
                </div>
              </form>
            </div>
          )}

          {editing && (
            <div className="modal-backdrop" onClick={() => setEditing(null)}>
              <form
                className="modal"
                onClick={(e) => e.stopPropagation()}
                onSubmit={handleSave}
              >
                <h3 style={{ marginBottom: 14 }}>
                  {editing.id ? "Амжилт / эвент засах" : "Шинэ эвент / амжилт бүртгэх"}
                </h3>

                <div className="grid-2">
                  <div className="field">
                    <label>Төрөл *</label>
                    <select
                      value={form.eventType}
                      onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                    >
                      {EVENT_TYPES.map((tItem) => (
                        <option key={tItem}>{tItem}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>Огноо *</label>
                    <input
                      type="date"
                      required
                      value={form.eventDate}
                      onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="field-group-label">Монгол мэдээлэл (MN)</div>
                <div className="field">
                  <label>Эвентийн / тэмцээний нэр (MN) *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>Хамрах хүрээ *</label>
                    <select
                      value={form.scope}
                      onChange={(e) => setForm({ ...form, scope: e.target.value })}
                    >
                      {SCOPES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>Байршил (MN)</label>
                    <input
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>Чиглэл</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                    >
                      {CATEGORIES.filter((c) => c !== "Бүгд").map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>Ангилал (Соло / Хос / Цөөхүүл)</label>
                    <input
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Авсан шагнал / Үр дүн (MN) *</label>
                  <input
                    required
                    value={form.award}
                    onChange={(e) => setForm({ ...form, award: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Нэмэлт тайлбар (MN)</label>
                  <textarea
                    rows={2}
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                  />
                </div>

                <div className="field-group-label">Англи орчуулга (EN — заавал биш)</div>
                <div className="field">
                  <label>Event / Competition Title (EN)</label>
                  <input
                    placeholder="e.g. International Dance Festival"
                    value={form.titleEn}
                    onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                  />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>Award / Result (EN)</label>
                    <input
                      placeholder="e.g. Grand Prix / Gold Cup"
                      value={form.awardEn}
                      onChange={(e) => setForm({ ...form, awardEn: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Location (EN)</label>
                    <input
                      placeholder="e.g. Seoul, South Korea"
                      value={form.locationEn}
                      onChange={(e) => setForm({ ...form, locationEn: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Notes (EN)</label>
                  <textarea
                    rows={2}
                    value={form.noteEn}
                    onChange={(e) => setForm({ ...form, noteEn: e.target.value })}
                  />
                </div>

                <div className="field-group-label">Бичлэг ба зураг</div>
                <div className="field">
                  <label>Бичлэгийн холбоос (YouTube линк тавибал сайт дотроо шууд тоглоно)</label>
                  <input
                    placeholder="https://www.youtube.com/watch?v=... эсвэл https://youtu.be/..."
                    value={form.link}
                    onChange={(e) => setForm({ ...form, link: e.target.value })}
                  />
                </div>

                <div className="field">
                  <label>Зургийн цомог ({form.images.length}/5 зураг)</label>
                  {form.images.length < 5 && (
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleMultiImagePick}
                    />
                  )}
                  {uploadingImg && (
                    <p style={{ fontSize: "0.82rem", marginTop: 4 }}>Зураг шахаж байна...</p>
                  )}
                  <div className="thumb-row">
                    {form.images.map((src, i) => (
                      <div key={i} className="thumb-box">
                        <img src={src} alt="" />
                        <button
                          type="button"
                          className="thumb-remove"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              images: prev.images.filter((_, idx) => idx !== i),
                            }))
                          }
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <label style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16 }}>
                  <input
                    type="checkbox"
                    style={{ width: "auto" }}
                    checked={form.verified}
                    onChange={(e) => setForm({ ...form, verified: e.target.checked })}
                  />
                  Баталгаажсан амжилт
                </label>

                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                  <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>
                    Болих
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Хадгалах
                  </button>
                </div>
              </form>
            </div>
          )}

          {editingHero && (
            <div className="modal-backdrop" onClick={() => setEditingHero(false)}>
              <form
                className="modal"
                onClick={(e) => e.stopPropagation()}
                onSubmit={handleSaveHero}
              >
                <h3 style={{ marginBottom: 14 }}>Hero нүүр & Background видео (MN / EN)</h3>

                <div className="field-group-label">Монгол мэдээлэл (MN)</div>
                <div className="field">
                  <label>Дээд жижиг шошго / Badge (MN)</label>
                  <input
                    value={heroForm.badge}
                    onChange={(e) => setHeroForm({ ...heroForm, badge: e.target.value })}
                  />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>Гарчиг - Эхний үг (MN)</label>
                    <input
                      value={heroForm.title}
                      onChange={(e) => setHeroForm({ ...heroForm, title: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Алтан өнгөтэй нэр (MN)</label>
                    <input
                      value={heroForm.highlight}
                      onChange={(e) => setHeroForm({ ...heroForm, highlight: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Товч танилцуулга (MN)</label>
                  <textarea
                    rows={3}
                    value={heroForm.subtitle}
                    onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })}
                  />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>Дэд гарчиг (MN)</label>
                    <input
                      value={heroForm.tagTitle}
                      onChange={(e) => setHeroForm({ ...heroForm, tagTitle: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Жижиг текст (MN)</label>
                    <input
                      value={heroForm.tagSub}
                      onChange={(e) => setHeroForm({ ...heroForm, tagSub: e.target.value })}
                    />
                  </div>
                </div>

                <div className="field-group-label">Англи орчуулга (EN — заавал биш)</div>
                <div className="field">
                  <label>Badge (EN)</label>
                  <input
                    placeholder="14 y/o • Mongolian dancer & stage performer"
                    value={heroForm.badgeEn || ""}
                    onChange={(e) => setHeroForm({ ...heroForm, badgeEn: e.target.value })}
                  />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>Title (EN)</label>
                    <input
                      placeholder="Ochirpurev"
                      value={heroForm.titleEn || ""}
                      onChange={(e) => setHeroForm({ ...heroForm, titleEn: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Highlight Name (EN)</label>
                    <input
                      placeholder="Chinguun"
                      value={heroForm.highlightEn || ""}
                      onChange={(e) => setHeroForm({ ...heroForm, highlightEn: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Subtitle (EN)</label>
                  <textarea
                    rows={3}
                    value={heroForm.subtitleEn || ""}
                    onChange={(e) => setHeroForm({ ...heroForm, subtitleEn: e.target.value })}
                  />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>Tag Title (EN)</label>
                    <input
                      placeholder="International Festival Winner"
                      value={heroForm.tagTitleEn || ""}
                      onChange={(e) => setHeroForm({ ...heroForm, tagTitleEn: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Tag Subtitle (EN)</label>
                    <input
                      placeholder="Korea • Shanghai • Hohhot • Bali"
                      value={heroForm.tagSubEn || ""}
                      onChange={(e) => setHeroForm({ ...heroForm, tagSubEn: e.target.value })}
                    />
                  </div>
                </div>

                <div className="field-group-label">YouTube Background Видео & Хөрөг зураг</div>
                <div className="field">
                  <label>Background YouTube бичлэгийн линк (Бүдэг, тасралтгүй loop, дуу нээх/хаах товчтой)</label>
                  <input
                    placeholder="https://www.youtube.com/watch?v=... эсвэл https://youtu.be/..."
                    value={heroForm.bannerVideoUrl || ""}
                    onChange={(e) => setHeroForm({ ...heroForm, bannerVideoUrl: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Хөрөг зураг (Portrait Card & PDF цээж зураг)</label>
                  <input type="file" accept="image/*" onChange={handleHeroImagePick} />
                  {heroForm.heroImage && (
                    <img
                      src={heroForm.heroImage}
                      alt="Hero preview"
                      style={{
                        width: 140,
                        height: 170,
                        objectFit: "cover",
                        borderRadius: 10,
                        marginTop: 8,
                      }}
                    />
                  )}
                </div>

                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                  <button type="button" className="btn btn-outline" onClick={() => setEditingHero(false)}>
                    Болих
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Хадгалах
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

/* ================= ROOT APP ================= */
function AppRoutes() {
  const [achievements, setAchievements] = useState(initialAchievements);
  const [hero, setHero] = useState(DEFAULT_HERO);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [gallery, setGallery] = useState([]);
  const [lang, setLang] = useState(() => localStorage.getItem("portfolio_lang") || "mn");

  const handleSetLang = (next) => {
    setLang(next);
    localStorage.setItem("portfolio_lang", next);
  };

  const loadAchievements = async () => {
    try {
      const q = query(collection(db, "achievements"), orderBy("year", "desc"));
      const snap = await getDocs(q);
      const fromDb = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      if (fromDb.length === 0) {
        setAchievements(initialAchievements);
        return;
      }

      const existingKeys = new Set(
        fromDb.map((item) => `${item.year}-${(item.title || "").trim().toLowerCase()}`)
      );
      const missingInitial = initialAchievements.filter(
        (init) =>
          !existingKeys.has(`${init.year}-${(init.title || "").trim().toLowerCase()}`)
      );

      const merged = [...fromDb, ...missingInitial].sort(
        (a, b) => Number(b.year || 0) - Number(a.year || 0)
      );
      setAchievements(merged);
    } catch (err) {
      console.error("Firestore achievements уншихад алдаа:", err);
      setAchievements(initialAchievements);
    }
  };

  const loadHero = async () => {
    try {
      const snap = await getDoc(doc(db, "site_settings", "hero"));
      if (snap.exists()) {
        setHero({ ...DEFAULT_HERO, ...snap.data() });
      }
    } catch (err) {
      console.error("Firestore hero уншихад алдаа:", err);
    }
  };

  const loadProfile = async () => {
    try {
      const snap = await getDoc(doc(db, "site_settings", "profile"));
      if (snap.exists()) {
        setProfile({ ...DEFAULT_PROFILE, ...snap.data() });
      }
    } catch (err) {
      console.error("Firestore profile уншихад алдаа:", err);
    }
  };

  const loadGallery = async () => {
    try {
      const snap = await getDoc(doc(db, "site_settings", "gallery"));
      if (snap.exists() && Array.isArray(snap.data().images)) {
        setGallery(snap.data().images);
      }
    } catch (err) {
      console.error("Firestore gallery уншихад алдаа:", err);
    }
  };

  useEffect(() => {
    loadAchievements();
    loadHero();
    loadProfile();
    loadGallery();
  }, []);

  const t = I18N[lang];

  return (
    <>
      <Navbar lang={lang} setLang={handleSetLang} />
      <Routes>
        {APP_MODE === "admin" ? (
          <>
            <Route
              path="/"
              element={
                <AdminPanel
                  achievements={achievements}
                  reloadAchievements={loadAchievements}
                  hero={hero}
                  reloadHero={loadHero}
                  profile={profile}
                  reloadProfile={loadProfile}
                  gallery={gallery}
                  reloadGallery={loadGallery}
                />
              }
            />
            <Route
              path="/preview"
              element={
                <PortfolioHome
                  achievements={achievements}
                  hero={hero}
                  profile={profile}
                  gallery={gallery}
                  lang={lang}
                />
              }
            />
            <Route
              path="/achievements"
              element={<AchievementsPage achievements={achievements} lang={lang} />}
            />
            <Route
              path="/achievements/:id"
              element={<AchievementDetail achievements={achievements} lang={lang} />}
            />
          </>
        ) : (
          <>
            <Route
              path="/"
              element={
                <PortfolioHome
                  achievements={achievements}
                  hero={hero}
                  profile={profile}
                  gallery={gallery}
                  lang={lang}
                />
              }
            />
            <Route
              path="/achievements"
              element={<AchievementsPage achievements={achievements} lang={lang} />}
            />
            <Route
              path="/achievements/:id"
              element={<AchievementDetail achievements={achievements} lang={lang} />}
            />
          </>
        )}
      </Routes>
      <footer className="footer">
        <div className="container">
          © {new Date().getFullYear()} {t.footerText}
        </div>
      </footer>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}