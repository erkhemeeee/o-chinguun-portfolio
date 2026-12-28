import { useEffect, useMemo, useState } from "react";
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
  X,
} from "lucide-react";
import { auth, db } from "./firebase";
import { initialAchievements } from "./data/initialAchievements";
import { compressImageToBase64 } from "./utils/imageCompress";

const APP_MODE = import.meta.env.VITE_APP_MODE || "public";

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
  title: "Очирпүрэвийн",
  highlight: "Чингүүн",
  subtitle:
    "Үндэсний бүжиг, бие биелгээ, спорт бүжиг (Стандарт, Латин Америк) болон олон улсын тайзны уралдаануудад Монголоо төлөөлөн оролцож, олон улсын алтан цом, гран-при хүртсэн залуу уран бүтээлч.",
  tagTitle: "Олон улсын наадмын ялагч",
  tagSub: "БНСУ • Шанхай • Хөх хот • Бали",
  heroImage: "",
};

const DEFAULT_PROFILE = {
  fullName: "Очирпүрэв Чингүүн",
  age: "14",
  school: "—",
  grade: "—",
  agency: "—",
  phone: "",
  parentPhone: "",
  email: "",
  facebookUrl: "",
  tiktokUrl: "",
  instagramUrl: "",
  bio: "Үндэсний бүжиг, бие биелгээ, спорт бүжиг (Стандарт, Латин Америк) болон тайзны урлагаар тууштай хичээллэж, дотоод болон олон улсын уралдаан наадмуудад Монгол Улсаа төлөөлөн амжилттай оролцож буй сурагч.",
  documentOrg: "МОНГОЛЫН СУРАГЧДЫН ХОЛБООНД",
  documentTitle: "СУРАГЧИЙН ХУВИЙН ХЭРЭГ, АМЖИЛТЫН ТОДОРХОЙЛОЛТ",
};

function getImages(item) {
  if (Array.isArray(item.images) && item.images.length > 0) return item.images;
  if (item.imageUrl) return [item.imageUrl];
  return [];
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

function Navbar() {
  return (
    <header className="nav no-print">
      <div className="container nav-inner">
        <Link to="/" className="brand">
          О.<span>ЧИНГҮҮН</span>
        </Link>
        <nav className="nav-links">
          {APP_MODE === "admin" ? (
            <>
              <Link to="/">Удирдлага</Link>
              <Link to="/preview">Портфолио үзэх</Link>
              <Link to="/achievements">Амжилтууд</Link>
              <span className="pill pill-gold">Admin</span>
            </>
          ) : (
            <>
              <Link to="/">Нүүр</Link>
              <Link to="/achievements">Амжилтууд</Link>
              <a href="/#collaborate" className="btn btn-primary btn-sm">
                Хамтрах
              </a>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

/* ================= PUBLIC HERO + PORTFOLIO ================= */
function PortfolioHome({ achievements, hero, profile }) {
  const navigate = useNavigate();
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
        <div className="container">
          <div className="hero-grid">
            <div>
              <span className="badge">
                <Award size={14} /> {hero.badge}
              </span>
              <h1>
                {hero.title}{" "}
                <span style={{ color: "var(--gold)" }}>{hero.highlight}</span>
              </h1>
              <p>{hero.subtitle}</p>
              <div className="hero-actions">
                <a href="#collaborate" className="btn btn-primary">
                  <Send size={16} /> Хамтран ажиллах
                </a>
                <Link to="/achievements" className="btn btn-outline">
                  <Award size={16} /> Бүх амжилт ({achievements.length})
                </Link>
              </div>

              <div className="stat-grid">
                <div className="stat">
                  <strong>{achievements.length}+</strong>
                  <span>Бүртгэгдсэн амжилт</span>
                </div>
                <div className="stat">
                  <strong>2023–2026</strong>
                  <span>Идэвхтэй он жилүүд</span>
                </div>
                <div className="stat">
                  <strong>4 улс</strong>
                  <span>Олон улсын тайз</span>
                </div>
                <div className="stat">
                  <strong>8 төрөл</strong>
                  <span>Эвент, тэмцээн, ТВ</span>
                </div>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-visual-inner">
                {hero.heroImage ? (
                  <img src={hero.heroImage} alt={hero.highlight} />
                ) : (
                  <>
                    <Award size={48} color="var(--gold)" style={{ marginBottom: 10 }} />
                    <span style={{ fontSize: "0.88rem" }}>Хөрөг зураг оруулаагүй</span>
                  </>
                )}
                <div className="hero-float-tag">
                  <strong style={{ display: "block", color: "var(--gold-light)" }}>
                    {hero.tagTitle}
                  </strong>
                  <span style={{ color: "#cbd5e1", fontSize: "0.78rem" }}>
                    {hero.tagSub}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">Хувийн хэрэг ба товч танилцуулга</h2>
          <p className="section-sub">Сургууль, харьяалал болон уран бүтээлийн товч намтар</p>
          <div className="card">
            <div className="grid-3" style={{ marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>Овог, нэр / Нас</div>
                <strong>{profile.fullName} ({profile.age} настай)</strong>
              </div>
              <div>
                <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>Сургууль / Анги</div>
                <strong>{profile.school} • {profile.grade}</strong>
              </div>
              <div>
                <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>Агентлаг / Клуб</div>
                <strong>{profile.agency}</strong>
              </div>
            </div>
            <p style={{ color: "#e5e7eb" }}>{profile.bio}</p>
          </div>
        </div>
      </section>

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
              <h2 className="section-title">Онцлох амжилтууд</h2>
              <p className="section-sub" style={{ marginBottom: 0 }}>
                Дарж дотогш орон бүх мэдээлэл, зургийн цомог болон бичлэгийг үзнэ үү
              </p>
            </div>
            <Link to="/achievements" className="btn btn-outline btn-sm">
              Бүгдийг харах →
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
                    <img src={imgs[0]} alt={item.title} className="ach-img" />
                  )}
                  <div className="meta-row">
                    <span className="pill pill-gold">{item.eventDate || item.year}</span>
                    <span className="pill">{getScope(item)}</span>
                    <span className="pill">{item.eventType || "Тэмцээн / Уралдаан"}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p style={{ color: "var(--gold)", fontWeight: 600 }}>{item.award}</p>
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
              <h2 className="section-title">Холбоо барих & Хамтран ажиллах</h2>
              <p className="section-sub">
                Эвент, тоглолт, брэнд хамтын ажиллагаа болон ТВ нэвтрүүлгийн урилгыг
                доорх сувгуудаар шууд холбогдон өгөх боломжтой.
              </p>

              {/* Албан ёсны холбоо барих мэдээлэл */}
              <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {profile.phone && (
                    <a
                      href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                      className="btn btn-outline"
                      style={{ justifyContent: "flex-start" }}
                    >
                      <Phone size={16} color="var(--gold)" />
                      <span>Өөрийн утас: <strong>{profile.phone}</strong></span>
                    </a>
                  )}

                  {profile.parentPhone && (
                    <a
                      href={`tel:${profile.parentPhone.replace(/\s+/g, "")}`}
                      className="btn btn-outline"
                      style={{ justifyContent: "flex-start" }}
                    >
                      <Phone size={16} color="var(--gold)" />
                      <span>Эцэг эхийн утас: <strong>{profile.parentPhone}</strong></span>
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
                      <span>И-мэйл: <strong>{profile.email}</strong></span>
                    </div>
                  )}
                </div>

                {(profile.facebookUrl || profile.instagramUrl || profile.tiktokUrl) && (
                  <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                    <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginBottom: 8 }}>
                      Сошиал хаягууд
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
                      Admin хэсгийн <strong>"Хувийн хэрэг засах"</strong> цэснээс утас, и-мэйл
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
                  Таны санал амжилттай илгээгдлээ!
                </div>
              )}
              <h3 style={{ marginBottom: 12 }}>Шууд санал илгээх</h3>
              <div className="field">
                <label>Таны нэр *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Байгууллага / Төсөл</label>
                <input
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Утас эсвэл И-мэйл *</label>
                <input
                  required
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Хамтран ажиллах төрөл</label>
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
                <label>Дэлгэрэнгүй мэдээлэл *</label>
                <textarea
                  required
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>
              <button disabled={sending} className="btn btn-primary" style={{ width: "100%" }}>
                <Send size={16} /> {sending ? "Илгээж байна..." : "Санал илгээх"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}

/* ================= ACHIEVEMENTS LIST ================= */
function AchievementsPage({ achievements }) {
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
        item.title.toLowerCase().includes(q) ||
        (item.award || "").toLowerCase().includes(q) ||
        (item.location || "").toLowerCase().includes(q);
      return matchYear && matchScope && matchType && matchQ;
    });
  }, [achievements, search, year, scope, eventType]);

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Амжилтуудын цомог</h1>
        <p className="section-sub">
          Нийт {achievements.length} бүртгэл • Шүүсэн: {filtered.length}
        </p>

        <div className="filters">
          <input
            placeholder="Нэр, шагнал, байршлаар хайх..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            {years.map((y) => (
              <option key={y} value={y}>
                {y === "Бүгд" ? "Бүх он" : `${y} он`}
              </option>
            ))}
          </select>
          <select value={scope} onChange={(e) => setScope(e.target.value)}>
            <option value="Бүгд">Бүх хамрах хүрээ</option>
            {SCOPES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={eventType} onChange={(e) => setEventType(e.target.value)}>
            <option value="Бүгд">Бүх төрөл</option>
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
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
                    <img src={imgs[0]} alt={item.title} className="ach-img" />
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
                  <h3>{item.title}</h3>
                  <p style={{ color: "var(--gold)", fontWeight: 600 }}>
                    {item.award}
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
                    <img src={imgs[0]} alt={item.title} className="list-thumb" />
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
                    <h3 style={{ fontSize: "1rem", marginBottom: 2 }}>{item.title}</h3>
                    <span style={{ color: "var(--gold)", fontWeight: 600, fontSize: "0.9rem" }}>
                      {item.award}
                    </span>
                  </div>
                  <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
                    Дэлгэрэнгүй →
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
function AchievementDetail({ achievements }) {
  const { id } = useParams();
  const [lightbox, setLightbox] = useState(null);
  const item = achievements.find((a) => a.id === id);

  if (!item) {
    return (
      <section className="section">
        <div className="container">
          <Link to="/achievements" className="btn btn-outline btn-sm" style={{ marginBottom: 16 }}>
            <ArrowLeft size={15} /> Буцах
          </Link>
          <div className="card">Амжилт олдсонгүй.</div>
        </div>
      </section>
    );
  }

  const imgs = getImages(item);

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 920 }}>
        <Link to="/achievements" className="btn btn-outline btn-sm" style={{ marginBottom: 18 }}>
          <ArrowLeft size={15} /> Бүх амжилт руу буцах
        </Link>

        <div className="card">
          <div className="meta-row">
            <span className="pill pill-gold">{item.eventType || "Тэмцээн / Уралдаан"}</span>
            <span className="pill">{getScope(item)}</span>
            {item.verified && (
              <span className="pill pill-ok">
                <CheckCircle2 size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
                Баталгаажсан
              </span>
            )}
          </div>

          <h1 style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.2rem)", marginBottom: 18 }}>
            {item.title}
          </h1>

          <div className="grid-2" style={{ marginBottom: 20, gap: 12 }}>
            <div style={{ background: "var(--bg-soft)", padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 4 }}>
                <Tag size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
                Төрөл
              </div>
              <strong>{item.eventType || "Тэмцээн / Уралдаан"}</strong>
            </div>

            <div style={{ background: "var(--bg-soft)", padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 4 }}>
                <Calendar size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
                Огноо
              </div>
              <strong>{item.eventDate || `${item.year} он`}</strong>
            </div>

            <div style={{ background: "var(--bg-soft)", padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 4 }}>
                <Globe size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
                Хамрах хүрээ
              </div>
              <strong>{getScope(item)}</strong>
            </div>

            <div style={{ background: "var(--bg-soft)", padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 4 }}>
                <Award size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
                Авсан шагнал / Үр дүн
              </div>
              <strong style={{ color: "var(--gold)" }}>{item.award}</strong>
            </div>

            <div style={{ background: "var(--bg-soft)", padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 4 }}>
                <MapPin size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
                Байршил / Хаана болсон
              </div>
              <strong>{item.location || "Тодорхойлоогүй"}</strong>
            </div>

            <div style={{ background: "var(--bg-soft)", padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 4 }}>
                Ангилал / Чиглэл
              </div>
              <strong>
                {item.category}
                {item.type && item.type !== "—" ? ` • ${item.type}` : ""}
              </strong>
            </div>
          </div>

          <div style={{ background: "var(--bg-soft)", padding: 16, borderRadius: 12, marginBottom: 20 }}>
            <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginBottom: 6 }}>
              Нэмэлт тайлбар, онцлог
            </div>
            <p style={{ color: "#e5e7eb" }}>
              {item.note || "Нэмэлт тайлбар хараахан оруулаагүй байна."}
            </p>
          </div>

          {item.link && (
            <a
              href={item.link}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
              style={{ marginBottom: 22 }}
            >
              <Video size={17} /> Бичлэг / Холбоос үзэх (YouTube / Drive)
              <ExternalLink size={15} />
            </a>
          )}

          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 18 }}>
            <h3 style={{ marginBottom: 6 }}>Зургийн цомог ({imgs.length}/5)</h3>
            {imgs.length === 0 ? (
              <p style={{ color: "var(--muted)" }}>
                Энэ амжилтад одоогоор зураг оруулаагүй байна.
              </p>
            ) : (
              <div className="gallery-grid">
                {imgs.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`${item.title} - ${idx + 1}`}
                    className="gallery-thumb"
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
  const [previewPdf, setPreviewPdf] = useState(false);
  const [heroForm, setHeroForm] = useState(hero);
  const [profileForm, setProfileForm] = useState(profile);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const emptyForm = {
    eventType: "Тэмцээн / Уралдаан",
    title: "",
    eventDate: "2026-12-28",
    year: 2026,
    scope: "Улсын хэмжээнд",
    location: "",
    category: "Үндэсний бүжиг",
    type: "",
    award: "",
    link: "",
    note: "",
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
      alert("Hero нүүр хэсэг амжилттай шинэчлэгдлээ!");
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
        eventDate: form.eventDate || "",
        year: parsedYear || 2026,
        scope: form.scope,
        location: form.location,
        category: form.category,
        type: form.type,
        award: form.award,
        link: form.link,
        note: form.note,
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
              <button className="btn btn-outline btn-sm" onClick={() => setEditingProfile(true)}>
                <User size={15} /> Хувийн хэрэг / Холбоо барих
              </button>
              <button className="btn btn-outline btn-sm" onClick={() => setEditingHero(true)}>
                <Settings size={15} /> Hero нүүр засах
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
                            {item.location && (
                              <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                                {item.location}
                              </div>
                            )}
                          </td>
                          <td style={{ color: "var(--gold)" }}>{item.award}</td>
                          <td>{imgs.length}/5</td>
                          <td>
                            <div style={{ display: "flex", gap: 6 }}>
                              <button
                                className="btn btn-outline btn-sm"
                                onClick={() => {
                                  setEditing(item);
                                  setForm({
                                    eventType: item.eventType || "Тэмцээн / Уралдаан",
                                    title: item.title,
                                    eventDate: item.eventDate || `${item.year}-01-01`,
                                    year: item.year,
                                    scope: getScope(item),
                                    location: item.location || "",
                                    category: item.category || "Үндэсний бүжиг",
                                    type: item.type || "",
                                    award: item.award || "",
                                    link: item.link || "",
                                    note: item.note || "",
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
                <h3 style={{ marginBottom: 14 }}>Хувийн хэрэг & Холбоо барих мэдээлэл</h3>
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
                <div className="grid-2">
                  <div className="field">
                    <label>Овог, нэр</label>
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
                    <label>Сургууль</label>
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
                  <label>Агентлаг / Клуб / Хамтлаг</label>
                  <input
                    value={profileForm.agency}
                    onChange={(e) => setProfileForm({ ...profileForm, agency: e.target.value })}
                  />
                </div>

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

                <div className="field">
                  <label>Товч намтар / Танилцуулга</label>
                  <textarea
                    rows={4}
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  />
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
                      {EVENT_TYPES.map((t) => (
                        <option key={t}>{t}</option>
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

                <div className="field">
                  <label>Эвентийн / тэмцээний нэр *</label>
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
                    <label>Байршил (Хаана болсон)</label>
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
                  <label>Авсан шагнал / Үр дүн *</label>
                  <input
                    required
                    value={form.award}
                    onChange={(e) => setForm({ ...form, award: e.target.value })}
                  />
                </div>

                <div className="field">
                  <label>Холбоос (YouTube / Google Drive)</label>
                  <input
                    value={form.link}
                    onChange={(e) => setForm({ ...form, link: e.target.value })}
                  />
                </div>

                <div className="field">
                  <label>Нэмэлт тайлбар</label>
                  <textarea
                    rows={3}
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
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
                <h3 style={{ marginBottom: 14 }}>Hero нүүр хэсэг засах</h3>
                <div className="field">
                  <label>Дээд жижиг шошго (Badge)</label>
                  <input
                    value={heroForm.badge}
                    onChange={(e) => setHeroForm({ ...heroForm, badge: e.target.value })}
                  />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>Гарчиг (Эхний үг)</label>
                    <input
                      value={heroForm.title}
                      onChange={(e) => setHeroForm({ ...heroForm, title: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Алтан өнгөтэй нэр</label>
                    <input
                      value={heroForm.highlight}
                      onChange={(e) => setHeroForm({ ...heroForm, highlight: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Товч танилцуулга</label>
                  <textarea
                    rows={3}
                    value={heroForm.subtitle}
                    onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })}
                  />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>Зургийн доод гарчиг</label>
                    <input
                      value={heroForm.tagTitle}
                      onChange={(e) => setHeroForm({ ...heroForm, tagTitle: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Зургийн доод жижиг текст</label>
                    <input
                      value={heroForm.tagSub}
                      onChange={(e) => setHeroForm({ ...heroForm, tagSub: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Нүүр хөрөг зураг (PDF дээр цээж зураг болж орно)</label>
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

  useEffect(() => {
    loadAchievements();
    loadHero();
    loadProfile();
  }, []);

  return (
    <>
      <Navbar />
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
                />
              }
            />
            <Route
              path="/achievements"
              element={<AchievementsPage achievements={achievements} />}
            />
            <Route
              path="/achievements/:id"
              element={<AchievementDetail achievements={achievements} />}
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
                />
              }
            />
            <Route
              path="/achievements"
              element={<AchievementsPage achievements={achievements} />}
            />
            <Route
              path="/achievements/:id"
              element={<AchievementDetail achievements={achievements} />}
            />
          </>
        )}
      </Routes>
      <footer className="footer">
        <div className="container">
          © {new Date().getFullYear()} Очирпүрэвийн Чингүүн — Албан ёсны портфолио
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