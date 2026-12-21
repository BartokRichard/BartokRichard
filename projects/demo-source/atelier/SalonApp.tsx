import { demoFetch as fetch } from "./demo-api";
("use client");
import { useState, useEffect, useCallback, useRef } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  CalendarDays,
  Heart,
  Sparkles,
  Scissors,
  Clock3,
  ChevronRight,
  ChevronLeft,
  Check,
  X,
  Plus,
  MapPin,
  Gift,
  BookOpen,
  LayoutGrid,
  LayoutDashboard,
  Users,
  Search,
  Bell,
  Menu,
  SlidersHorizontal,
  CheckCircle2,
  Download,
  Crown,
  Leaf,
  Coffee,
  MoreHorizontal,
  LogIn,
  RefreshCw,
  TrendingUp,
  BadgeCheck,
  Star,
  CircleHelp,
  Loader2,
} from "lucide-react";
import {
  services,
  team,
  money,
  time,
  localDay,
  dayOffset,
  dayLabel,
  hours,
  nextOpenDay,
} from "./catalog";
import "./salon.css";
type Service = (typeof services)[number];
type Booking = {
  id: string;
  user_id: string;
  service_id: string;
  staff_id: string;
  day: string;
  minute: number;
  duration: number;
  price: number;
  name: string;
  email: string;
  phone: string;
  note: string;
  status: string;
};
type Wait = {
  id: string;
  service_id: string;
  staff_id: string;
  day: string;
  name: string;
  email: string;
};
type Profile = { hair: string; goal: string; note: string; favorites: string };
type Data = {
  user: { name: string; email: string } | null;
  isAdmin: boolean;
  bookings: Booking[];
  waitlist: Wait[];
  rewards: {
    id: string;
    title: string;
    cost: number;
    used_at: string | null;
  }[];
  profile: Profile | null;
  points: number;
  adminRewards?: {
    id: string;
    title: string;
    cost: number;
    name: string | null;
    used_at: string | null;
  }[];
  adminBookings?: Booking[];
  adminWaitlist?: Wait[];
  profiles?: { user_id: string; hair: string; goal: string; note: string }[];
};
const empty: Data = {
  user: null,
  isAdmin: false,
  bookings: [],
  waitlist: [],
  rewards: [],
  profile: null,
  points: 0,
};
const navs = [
  { id: "discover", text: "Felfedezés", icon: LayoutGrid },
  { id: "bookings", text: "Időpontjaim", icon: CalendarDays },
  { id: "journal", text: "Stílusnaplóm", icon: BookOpen },
  { id: "club", text: "Atelier Club", icon: Crown },
];
const categories = ["Összes", "Hajvágás", "Hajfestés", "Hajápolás", "Styling"];
export default function SalonApp() {
  const [view, setView] = useState("discover"),
    [category, setCategory] = useState("Összes"),
    [query, setQuery] = useState(""),
    [favoriteOnly, setFavoriteOnly] = useState(false),
    [menu, setMenu] = useState(false),
    [data, setData] = useState<Data>(empty),
    [loadError, setLoadError] = useState(""),
    [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState<{
      service: Service;
      prior?: Booking;
      staffId?: string;
    } | null>(null),
    [toast, setToast] = useState(""),
    [panel, setPanel] = useState<"notifications" | "help" | null>(null),
    [confirm, setConfirm] = useState<Booking | null>(null),
    [busy, setBusy] = useState(false),
    [detail, setDetail] = useState<Booking | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]),
    [adminDay, setAdminDay] = useState(localDay()),
    [adminTab, setAdminTab] = useState("calendar"),
    [staffFilter, setStaffFilter] = useState("all");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function notify(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 4500);
  }
  const reload = useCallback(async () => {
    setLoadError("");
    try {
      const r = await fetch("/api/salon?admin=1");
      const d = (await r.json()) as Data & { error?: string };
      if (!r.ok) throw new Error(d.error);
      setData(d);
      if (d.profile) setFavorites(JSON.parse(d.profile.favorites || "[]"));
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Kapcsolódási hiba.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    reload();
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [reload]);
  function navigate(v: string) {
    setView(v);
    setMenu(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function mutate(body: Record<string, unknown>) {
    const r = await fetch("/api/salon", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const d = (await r.json()) as {
      signin?: boolean;
      error?: string;
      ok?: boolean;
    };
    if (!r.ok) {
      if (d.signin) notify("A mentéshez jelentkezz be a jobb felső sarokban.");
      throw new Error(d.error || "Nem sikerült a mentés.");
    }
    return d;
  }
  async function toggleFavorite(id: string) {
    const next = favorites.includes(id)
      ? favorites.filter((x) => x !== id)
      : [...favorites, id];
    if (!data.user) {
      notify("A kedvencek mentéséhez jelentkezz be.");
      return;
    }
    setFavorites(next);
    try {
      await mutate({
        action: "profile",
        hair: data.profile?.hair || "Hullámos",
        goal: data.profile?.goal || "Egészséges, fényes haj",
        note: data.profile?.note || "",
        favorites: next,
      });
      setData((d) => ({
        ...d,
        profile: {
          hair: d.profile?.hair || "Hullámos",
          goal: d.profile?.goal || "Egészséges, fényes haj",
          note: d.profile?.note || "",
          favorites: JSON.stringify(next),
        },
      }));
    } catch (e) {
      setFavorites(favorites);
      notify((e as Error).message);
    }
  }
  const salonBookings = data.adminBookings || data.bookings,
    salonWaitlist = data.adminWaitlist || data.waitlist;
  const upcoming = data.bookings.filter(
    (b) => b.status === "confirmed" && b.day >= localDay(),
  );
  const shown = services.filter(
    (s) =>
      (category === "Összes" || s.category === category) &&
      (!favoriteOnly || favorites.includes(s.id)) &&
      (s.name + " " + s.desc)
        .toLocaleLowerCase("hu")
        .includes(query.toLocaleLowerCase("hu")),
  );
  const title = navs.find((n) => n.id === view)?.text || "Szalonkezelő";
  const dateToday = dayLabel(localDay(), {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return (
    <div className="app-shell">
      {menu && (
        <button
          className="sidebar-backdrop"
          aria-label="Menü bezárása"
          onClick={() => setMenu(false)}
        />
      )}
      <aside className={"sidebar " + (menu ? "mobile-open" : "")}>
        <button
          className="brand"
          onClick={() => navigate("discover")}
          aria-label="Atelier kezdőlap"
        >
          ATELIER<span className="brand-dot">.</span>
          <small>HAIR & A LITTLE SELF-CARE</small>
        </button>
        <div className="salon-switch">
          <span className="salon-monogram">a.</span>
          <div>
            <strong>Atelier Hair Studio</strong>
            <small>
              <span className="status-dot" /> Bemutató szalon
            </small>
          </div>
          <ChevronRight size={16} />
        </div>
        <span className="nav-label">A TE ATELIER-D</span>
        <nav>
          {navs.map((n) => (
            <button
              key={n.id}
              onClick={() => navigate(n.id)}
              className={"nav-item " + (view === n.id ? "active" : "")}
            >
              <n.icon size={19} />
              <span>{n.text}</span>
              {n.id === "bookings" && upcoming.length > 0 && (
                <b className="count">{upcoming.length}</b>
              )}
              {n.id === "club" && <span className="new-label">PLUS</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-club">
          <span className="tiny-spark">
            <Sparkles size={20} />
          </span>
          <p>
            A jó stílus
            <br />
            meghálálja magát.
          </p>
          <small>
            Gyűjts pontokat minden
            <br />
            látogatásod után.
          </small>
          <button onClick={() => navigate("club")}>
            Fedezd fel a Clubot <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="sidebar-bottom">
          <button
            className={"nav-item " + (view === "admin" ? "active" : "")}
            onClick={() => navigate("admin")}
          >
            <LayoutDashboard size={18} />
            <span>Szalon nézet</span>
            <ArrowUpRight size={15} />
          </button>
          <button className="nav-item" onClick={() => setPanel("help")}>
            <CircleHelp size={18} />
            <span>Segíthetünk?</span>
          </button>
          <div className="sidebar-foot">
            <span className="small-mark">a.</span>
            <span>Egy jó hajnap itt kezdődik.</span>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="icon-button mobile-menu"
              aria-label="Menü"
              onClick={() => setMenu(true)}
            >
              <Menu size={22} />
            </button>
            <span>Vendégtér</span>
            <ChevronRight size={13} />
            <strong>{title}</strong>
          </div>
          <div className="top-actions">
            <span className="top-date">{dateToday}</span>
            <span className="top-separator" />
            <button
              className={
                "icon-button notification-button " +
                (panel === "notifications" ? "selected" : "")
              }
              aria-label="Értesítések"
              onClick={() =>
                setPanel(panel === "notifications" ? null : "notifications")
              }
            >
              <Bell size={19} />
              {upcoming.length > 0 && <i />}
            </button>
            {data.user ? (
              <button
                className="profile-bubble"
                aria-label="Profil megnyitása"
                onClick={() => navigate("journal")}
              >
                {data.user.name === "Vendég"
                  ? "ÉN"
                  : data.user.name.slice(0, 2).toUpperCase()}
              </button>
            ) : (
              <a
                className="login"
                href="/signin-with-chatgpt?return_to=/"
                target="_top"
              >
                <LogIn size={16} /> Belépés
              </a>
            )}
          </div>
        </header>
        <main className="main-content">
          {loadError && (
            <div className="error-banner" role="alert">
              {loadError}
              <button onClick={reload}>
                Újrapróbálás <RefreshCw size={14} />
              </button>
            </div>
          )}
          {view === "discover" && (
            <>
              <div className="page-intro">
                <div>
                  <div className="eyebrow">
                    JÓ, HOGY ITT VAGY <span>✳</span>
                  </div>
                  <h1>Ma magadat válaszd.</h1>
                  <p>
                    Egy friss fazon. Egy új árnyalat. Egy kis idő, ami csak
                    rólad szól.
                  </p>
                </div>
                <button
                  className="text-link intro-link"
                  onClick={() => navigate("bookings")}
                >
                  Időpontjaim <ArrowUpRight size={17} />
                </button>
              </div>
              <section className="hero">
                <div className="hero-copy">
                  <div className="hero-kicker">
                    <span /> A STÍLUSOD IDEJE
                  </div>
                  <h2>
                    Új haj.
                    <br />
                    Új <em>lendület.</em>
                  </h2>
                  <p>
                    Találd meg a hozzád illő szolgáltatást,
                    <br className="desktop-break" /> a többit bízd ránk. A jó
                    hajnapod itt kezdődik.
                  </p>
                  <button
                    className="btn primary"
                    onClick={() => setBooking({ service: services[0] })}
                  >
                    Lefoglalom az énidőm <ArrowUpRight size={18} />
                  </button>
                  <div className="hero-note">
                    <CheckCircle2 size={14} /> Néhány kattintás. Semmi
                    telefonálás.
                  </div>
                </div>
                <div className="hero-image">
                  <img
                    src="./images/portrait.jpg"
                    alt="Természetes, hosszú hajú nő portréja"
                  />
                  <div className="image-grain" />
                  <span className="hero-image-word">
                    your hair,
                    <br />
                    <em>your story.</em>
                  </span>
                  <div className="hero-image-badge">
                    <span>
                      <Scissors size={19} />
                    </span>
                    <div>
                      <strong>Rád hangolva.</strong>
                      <small>Személyes figyelem, minden alkalommal.</small>
                    </div>
                  </div>
                  <span className="hero-issue">THE ATELIER EDIT / 01</span>
                </div>
              </section>
              <div className="trust-strip">
                <span>
                  <BadgeCheck size={17} /> Tapasztalt stylistok
                </span>
                <i />
                <span>
                  <Leaf size={17} /> Személyre szabott ápolás
                </span>
                <i />
                <span>
                  <CalendarDays size={17} /> Egyszerű, rugalmas foglalás
                </span>
                <i />
                <span>
                  <Coffee size={17} /> Egy kávé mindig jár
                </span>
              </div>
              <section className="services-section">
                <div className="section-heading">
                  <div>
                    <div className="eyebrow">AMIRE MOST VÁGYSZ</div>
                    <h2>Egy lépéssel közelebb önmagadhoz.</h2>
                  </div>
                  <span className="section-counter">
                    {shown.length} szolgáltatás
                  </span>
                </div>
                <div className="service-toolbar">
                  <div className="category-tabs">
                    {categories.map((c) => (
                      <button
                        key={c}
                        className={category === c ? "active" : ""}
                        onClick={() => setCategory(c)}
                      >
                        {c === "Összes" && <LayoutGrid size={15} />} {c}
                      </button>
                    ))}
                  </div>
                  <div className="filter-actions">
                    <div className="search-box">
                      <Search size={16} />
                      <input
                        aria-label="Szolgáltatás keresése"
                        placeholder="Keresés"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                    </div>
                    <button
                      className={
                        "icon-button favorite-filter " +
                        (favoriteOnly ? "selected" : "")
                      }
                      title="Csak kedvencek"
                      aria-label="Csak kedvencek"
                      aria-pressed={favoriteOnly}
                      onClick={() => setFavoriteOnly(!favoriteOnly)}
                    >
                      <Heart
                        size={18}
                        fill={favoriteOnly ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                </div>
                <div className="service-grid">
                  {shown.map((s, i) => (
                    <article className="service-card" key={s.id}>
                      <button
                        className="service-photo"
                        onClick={() => setBooking({ service: s })}
                      >
                        <img src={s.image} alt={s.name} loading="lazy" />
                        <span className="service-tag">{s.tag}</span>
                      </button>
                      <button
                        className={
                          "favorite " +
                          (favorites.includes(s.id) ? "is-favorite" : "")
                        }
                        aria-label={
                          (favorites.includes(s.id)
                            ? "Eltávolítás a kedvencekből: "
                            : "Kedvencnek jelölés: ") + s.name
                        }
                        onClick={() => toggleFavorite(s.id)}
                      >
                        <Heart
                          size={17}
                          fill={
                            favorites.includes(s.id) ? "currentColor" : "none"
                          }
                        />
                      </button>
                      <div className="service-body">
                        <div className="service-meta">
                          {s.category}
                          <span />
                          <Clock3 size={12} />
                          {s.duration} perc
                        </div>
                        <h3>
                          <button onClick={() => setBooking({ service: s })}>
                            {s.name}
                          </button>
                        </h3>
                        <p>{s.desc}</p>
                        <div className="service-bottom">
                          <div>
                            <strong>{money(s.price)}</strong>
                            <small>teljes csomagár</small>
                          </div>
                          <button
                            aria-label={s.name + " foglalása"}
                            onClick={() => setBooking({ service: s })}
                          >
                            <ArrowUpRight size={22} />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                {shown.length === 0 && (
                  <div className="empty-state">
                    <Search />
                    <h3>Most nincs ilyen találat.</h3>
                    <p>Próbálj másik kategóriát vagy keresőkifejezést.</p>
                    <button
                      className="btn secondary"
                      onClick={() => {
                        setCategory("Összes");
                        setQuery("");
                        setFavoriteOnly(false);
                      }}
                    >
                      Szűrők törlése
                    </button>
                  </div>
                )}
              </section>
              <section className="extra-grid">
                <button
                  className="extra-card sage"
                  onClick={() => navigate("journal")}
                >
                  <span className="extra-icon">
                    <BookOpen size={23} />
                  </span>
                  <div>
                    <span className="eyebrow">A HAJADNAK IS VAN TÖRTÉNETE</span>
                    <h3>A stílusod, egy helyen.</h3>
                    <p>Hajprofil, kedvencek és az összes látogatásod.</p>
                  </div>
                  <ArrowUpRight size={24} />
                </button>
                <button
                  className="extra-card rose"
                  onClick={() => navigate("club")}
                >
                  <span className="extra-icon">
                    <Gift size={24} />
                  </span>
                  <div>
                    <span className="eyebrow">TÖBB MINT EGY JÓ FRIZURA</span>
                    <h3>Jól áll neked a Club.</h3>
                    <p>Látogatásokból pontok. Pontokból meglepetések.</p>
                  </div>
                  <ArrowUpRight size={24} />
                </button>
              </section>
              <section className="team-section">
                <div className="section-heading">
                  <div>
                    <div className="eyebrow">JÓ KEZEKBEN LESZEL</div>
                    <h2>Ismerd meg a stylistjaidat.</h2>
                  </div>
                  <span className="muted">
                    Szakértelem, egy kis személyességgel.
                  </span>
                </div>
                <div className="team-grid">
                  {team.map((t) => (
                    <button
                      key={t.id}
                      className="team-card"
                      onClick={() =>
                        setBooking({
                          service: services.find((s) =>
                            s.staff.includes(t.id),
                          )!,
                          staffId: t.id,
                        })
                      }
                    >
                      <img src={t.image} alt={t.name} />
                      <div>
                        <strong>{t.name}</strong>
                        <small>{t.role}</small>
                      </div>
                      <ArrowUpRight size={20} />
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}
          {view === "bookings" && (
            <>
              <PageIntro
                eyebrow="MINDEN JÓ HAJNAPOD"
                title="Idő, amit magadra szánsz."
                text="Kövesd a foglalásaidat, vagy tervezz be egy új kis énidőt."
              />
              <div className="section-heading">
                <h2>
                  Következő alkalmaid{" "}
                  <span className="pill-count">{upcoming.length}</span>
                </h2>
                <button
                  className="btn primary small"
                  onClick={() => setBooking({ service: services[0] })}
                >
                  <Plus size={16} /> Új foglalás
                </button>
              </div>
              {loading ? (
                <Loading />
              ) : upcoming.length === 0 ? (
                <Empty
                  icon={CalendarDays}
                  title="A következő jó hajnap még rád vár."
                  text="Válassz egy szolgáltatást, mi pedig megtaláljuk a neked jó időpontot."
                  action={() => navigate("discover")}
                  actionText="Felfedezem a szolgáltatásokat"
                />
              ) : (
                <div className="booking-list">
                  {upcoming.map((b) => (
                    <BookingCard
                      key={b.id}
                      b={b}
                      onDetail={() => setDetail(b)}
                      onCancel={() => setConfirm(b)}
                      onMove={() =>
                        setBooking({
                          service: services.find((s) => s.id === b.service_id)!,
                          prior: b,
                        })
                      }
                    />
                  ))}
                </div>
              )}
              {data.waitlist.length > 0 && (
                <section className="spaced">
                  <h2>Várólistáid</h2>
                  <p className="muted">
                    Ha felszabadul időpont, itt megjelenik. Külső értesítés még
                    nincs bekapcsolva.
                  </p>
                  {data.waitlist.map((w) => (
                    <div className="list-row" key={w.id}>
                      <Clock3 size={20} />
                      <div>
                        <strong>
                          {services.find((s) => s.id === w.service_id)?.name}
                        </strong>
                        <small>
                          {dayLabel(w.day)} ·{" "}
                          {team.find((t) => t.id === w.staff_id)?.name ||
                            "Bármelyik stylist"}
                        </small>
                      </div>
                      <button
                        className="text-link"
                        onClick={async () => {
                          try {
                            await mutate({
                              action: "remove-waitlist",
                              id: w.id,
                            });
                            reload();
                            notify("Leiratkoztál a várólistáról.");
                          } catch (e) {
                            notify((e as Error).message);
                          }
                        }}
                      >
                        Leiratkozás
                      </button>
                      <button
                        className="btn secondary small"
                        onClick={() =>
                          setBooking({
                            service: services.find(
                              (s) => s.id === w.service_id,
                            )!,
                          })
                        }
                      >
                        Időpontok
                      </button>
                    </div>
                  ))}
                </section>
              )}
              <section className="spaced">
                <h2>Korábbi látogatások és lemondások</h2>
                {data.bookings.filter((b) => !upcoming.includes(b)).length ===
                0 ? (
                  <p className="muted">
                    Itt őrizzük majd a korábbi alkalmaidat.
                  </p>
                ) : (
                  data.bookings
                    .filter((b) => !upcoming.includes(b))
                    .map((b) => (
                      <div className="list-row" key={b.id}>
                        <Scissors size={18} />
                        <div>
                          <strong>
                            {services.find((s) => s.id === b.service_id)?.name}
                          </strong>
                          <small>
                            {dayLabel(b.day)} · {time(b.minute)}
                          </small>
                        </div>
                        <span className={"status " + b.status}>
                          {b.status === "completed"
                            ? "Teljesítve"
                            : b.status === "cancelled"
                              ? "Lemondva"
                              : "Lezárásra vár"}
                        </span>
                        <button
                          className="text-link"
                          onClick={() =>
                            setBooking({
                              service: services.find(
                                (s) => s.id === b.service_id,
                              )!,
                            })
                          }
                        >
                          Újrafoglalom <ArrowUpRight size={16} />
                        </button>
                      </div>
                    ))
                )}
              </section>
            </>
          )}
          {view === "journal" && (
            <>
              <PageIntro
                eyebrow="MINDEN RÉSZLET SZÁMÍT"
                title="A stílusod története."
                text="A kedvenc fazonjaid, a hajad igényei, a saját ritmusod."
              />
              <div className="journal-grid">
                <ProfileEditor
                  profile={data.profile}
                  favorites={favorites}
                  user={!!data.user}
                  save={async (p) => {
                    await mutate({ action: "profile", ...p, favorites });
                    await reload();
                    notify("A stílusprofilodat elmentettük.");
                  }}
                />
                <div className="journal-side">
                  <div className="editorial-note">
                    <Leaf size={28} />
                    <h3>
                      A hajad is megérdemli
                      <br />a személyes figyelmet.
                    </h3>
                    <p>
                      A megadott igényeket a szalon is látja, így a következő
                      alkalom már azelőtt rólad szól, hogy megérkeznél.
                    </p>
                    <span>THE LITTLE DETAILS MATTER</span>
                  </div>
                  <div className="white-card">
                    <h3>A te ritmusod</h3>
                    <p className="muted">
                      Két hajvágás között általában 6–8 hét telik el. A pontos
                      ritmust a stylistoddal alakítsátok ki.
                    </p>
                    <button
                      className="text-link"
                      onClick={() => setBooking({ service: services[0] })}
                    >
                      Tervezem a következő alkalmat <ArrowUpRight size={17} />
                    </button>
                  </div>
                </div>
              </div>
              <section className="spaced">
                <div className="section-heading">
                  <h2>Elmentett kedvenceid</h2>
                  <Heart size={20} />
                </div>
                {favorites.length === 0 ? (
                  <p className="muted">
                    Koppints a szívre a szolgáltatásoknál, és itt megtalálod a
                    kedvenceidet.
                  </p>
                ) : (
                  <div className="favorite-grid">
                    {services
                      .filter((s) => favorites.includes(s.id))
                      .map((s) => (
                        <button
                          key={s.id}
                          className="mini-service"
                          onClick={() => setBooking({ service: s })}
                        >
                          <img src={s.image} alt="" />
                          <div>
                            <strong>{s.name}</strong>
                            <small>
                              {money(s.price)} · {s.duration} perc
                            </small>
                          </div>
                          <ArrowUpRight size={20} />
                        </button>
                      ))}
                  </div>
                )}
              </section>
            </>
          )}
          {view === "club" && (
            <>
              <PageIntro
                eyebrow="ATELIER CLUB"
                title="A törődés visszajár."
                text="Minden látogatással közelebb kerülsz a következő meglepetéshez."
              />
              <div className="club-grid">
                <div className="membership">
                  <div className="membership-head">
                    <span>ATELIER.</span>
                    <Crown size={26} />
                  </div>
                  <span className="club-label">YOUR GOOD HAIR CLUB</span>
                  <h2>
                    {data.points || 0}
                    <small>pont</small>
                  </h2>
                  <div className="points-progress">
                    <span
                      style={{
                        width:
                          Math.min(100, ((data.points || 0) / 300) * 100) + "%",
                      }}
                    />
                  </div>
                  <p>
                    {Math.max(0, 300 - (data.points || 0))} pont a fejmasszázs
                    jutalmadig
                  </p>
                  <div className="membership-bottom">
                    <span>{data.user?.name || "A TE NEVED HELYE"}</span>
                    <span>MEMBER / ATELIER</span>
                  </div>
                </div>
                <div className="club-explainer">
                  <span className="eyebrow">EGYSZERŰEN JÓ ÉRZÉS</span>
                  <h2>A te hajad. A te előnyeid.</h2>
                  <p>
                    Minden teljesített látogatás után{" "}
                    <strong>100 Ft-onként 1 pontot</strong> írunk jóvá. A
                    pontjaidat itt válthatod be, a jutalomkódodat pedig mutasd
                    meg a szalonban.
                  </p>
                  <div className="club-perks">
                    <span>
                      <Check size={16} /> Díjmentes tagság
                    </span>
                    <span>
                      <Check size={16} /> Automatikus pontgyűjtés
                    </span>
                    <span>
                      <Check size={16} /> Valódi szalonélmények
                    </span>
                  </div>
                </div>
              </div>
              <div className="section-heading spaced">
                <h2>Válassz valami jót magadnak.</h2>
                <span className="muted">A kedvenceink, neked.</span>
              </div>
              <div className="reward-grid">
                {[
                  {
                    id: "care",
                    icon: Sparkles,
                    cost: 300,
                    title: "10 perc teljes kikapcsolás",
                    desc: "Ajándék fejmasszázs a következő látogatásodhoz.",
                  },
                  {
                    id: "discount",
                    icon: Gift,
                    cost: 600,
                    title: "Egy kis extra öröm",
                    desc: "3 000 Ft kedvezmény egy szabadon választott szolgáltatásból.",
                  },
                ].map((r) => (
                  <div className="reward-card" key={r.id}>
                    <span className="reward-icon">
                      <r.icon size={27} />
                    </span>
                    <span className="reward-cost">{r.cost} PONT</span>
                    <h3>{r.title}</h3>
                    <p>{r.desc}</p>
                    <button
                      className="btn secondary"
                      disabled={(data.points || 0) < r.cost || busy}
                      onClick={async () => {
                        setBusy(true);
                        try {
                          await mutate({ action: "redeem", reward: r.id });
                          await reload();
                          notify(
                            "A jutalmat beváltottad! A kódod lent találod.",
                          );
                        } catch (e) {
                          notify((e as Error).message);
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {(data.points || 0) < r.cost
                        ? "Még " +
                          (r.cost - (data.points || 0)) +
                          " pont hiányzik"
                        : "Beváltom"}{" "}
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                ))}
              </div>
              {data.rewards.length > 0 && (
                <section className="spaced">
                  <h2>Beváltott jutalmaid</h2>
                  {data.rewards.map((r) => (
                    <div className="list-row" key={r.id}>
                      <Gift size={20} />
                      <div>
                        <strong>{r.title}</strong>
                        <small>
                          {r.used_at
                            ? "Ezt a jutalmadat már felhasználtad."
                            : "Mutasd meg ezt a kódot a szalonban."}
                        </small>
                      </div>
                      <code>{r.id.slice(0, 8).toUpperCase()}</code>
                    </div>
                  ))}
                </section>
              )}
            </>
          )}
          {view === "admin" && (
            <>
              <div className="page-intro">
                <div>
                  <div className="eyebrow">
                    ATELIER BUSINESS <span>✳</span>
                  </div>
                  <h1>Jó napot a szalonodnak.</h1>
                  <p>
                    Minden időpont, minden vendég, minden apró részlet egy
                    helyen.
                  </p>
                </div>
                <span className="preview-chip">Privát próbaüzem</span>
              </div>
              {!data.isAdmin ? (
                <Empty
                  icon={LayoutDashboard}
                  title="A szalonod egy helyen."
                  text={
                    data.user
                      ? "A szalonkezeléshez adminisztrátori jogosultság szükséges."
                      : "Jelentkezz be a privát szalonkezelő kipróbálásához."
                  }
                />
              ) : (
                <>
                  <AdminStats bookings={salonBookings} day={adminDay} />
                  <div className="admin-tabs">
                    {[
                      { id: "calendar", text: "Naptár", icon: CalendarDays },
                      { id: "guests", text: "Vendégek", icon: Users },
                      { id: "waitlist", text: "Várólista", icon: Clock3 },
                      {
                        id: "insights",
                        text: "Szalon pulzus",
                        icon: TrendingUp,
                      },
                      { id: "rewards", text: "Club-jutalmak", icon: Gift },
                    ].map((n) => (
                      <button
                        key={n.id}
                        className={adminTab === n.id ? "active" : ""}
                        onClick={() => setAdminTab(n.id)}
                      >
                        <n.icon size={17} />
                        {n.text}
                        {n.id === "waitlist" && (
                          <span className="pill-count">
                            {salonWaitlist.length}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                  {adminTab === "calendar" && (
                    <>
                      <div className="calendar-toolbar">
                        <div className="calendar-date">
                          <button
                            className="icon-button"
                            aria-label="Előző nap"
                            onClick={() => setAdminDay(dayOffset(-1, adminDay))}
                          >
                            <ChevronLeft size={20} />
                          </button>
                          <div>
                            <strong>{dayLabel(adminDay)}</strong>
                            <small>Minden időpont budapesti idő szerint</small>
                          </div>
                          <button
                            className="icon-button"
                            aria-label="Következő nap"
                            onClick={() => setAdminDay(dayOffset(1, adminDay))}
                          >
                            <ChevronRight size={20} />
                          </button>
                          <button
                            className="btn secondary small"
                            onClick={() => setAdminDay(localDay())}
                          >
                            Ma
                          </button>
                        </div>
                        <div className="calendar-tools">
                          <input
                            type="date"
                            aria-label="Naptár napja"
                            value={adminDay}
                            onChange={(e) =>
                              e.target.value && setAdminDay(e.target.value)
                            }
                          />
                          <select
                            aria-label="Stylist szűrő"
                            value={staffFilter}
                            onChange={(e) => setStaffFilter(e.target.value)}
                          >
                            <option value="all">Összes stylist</option>
                            {team.map((t) => (
                              <option value={t.id} key={t.id}>
                                {t.name}
                              </option>
                            ))}
                          </select>
                          <button
                            className="btn primary small"
                            onClick={() => setBooking({ service: services[0] })}
                          >
                            <Plus size={16} /> Foglalás
                          </button>
                        </div>
                      </div>
                      <div className="schedule-scroll">
                        <div className="schedule">
                          <div className="schedule-heading">
                            <div className="hour-label">
                              <Clock3 size={17} />
                            </div>
                            {team
                              .filter(
                                (t) =>
                                  staffFilter === "all" || t.id === staffFilter,
                              )
                              .map((t) => (
                                <div key={t.id} className="schedule-person">
                                  <img src={t.image} alt="" />
                                  <div>
                                    <strong>{t.name}</strong>
                                    <small>{t.role.split(" · ")[0]}</small>
                                  </div>
                                </div>
                              ))}
                          </div>
                          {hours(adminDay) ? (
                            <div className="schedule-body">
                              <div className="schedule-times">
                                {Array.from(
                                  {
                                    length: Math.ceil(
                                      (hours(adminDay)!.close - 540) / 60,
                                    ),
                                  },
                                  (_, i) => (
                                    <span key={i}>{time(540 + i * 60)}</span>
                                  ),
                                )}
                              </div>
                              {team
                                .filter(
                                  (t) =>
                                    staffFilter === "all" ||
                                    t.id === staffFilter,
                                )
                                .map((t) => (
                                  <div
                                    key={t.id}
                                    className="schedule-lane"
                                    style={{
                                      height:
                                        (hours(adminDay)!.close - 540) * 1.3,
                                    }}
                                  >
                                    {Array.from(
                                      {
                                        length: Math.ceil(
                                          (hours(adminDay)!.close - 540) / 60,
                                        ),
                                      },
                                      (_, i) => (
                                        <i key={i} style={{ top: i * 78 }} />
                                      ),
                                    )}
                                    {salonBookings
                                      .filter(
                                        (b) =>
                                          b.day === adminDay &&
                                          b.staff_id === t.id &&
                                          b.status !== "cancelled",
                                      )
                                      .map((b) => (
                                        <button
                                          key={b.id}
                                          className={
                                            "schedule-event " +
                                            (b.status === "completed"
                                              ? "done"
                                              : "")
                                          }
                                          style={{
                                            top: (b.minute - 540) * 1.3,
                                            height: Math.max(
                                              48,
                                              b.duration * 1.3 - 5,
                                            ),
                                          }}
                                          onClick={() => setDetail(b)}
                                        >
                                          <small>
                                            {time(b.minute)} –{" "}
                                            {time(b.minute + b.duration)}
                                          </small>
                                          <strong>{b.name}</strong>
                                          <span>
                                            {
                                              services.find(
                                                (s) => s.id === b.service_id,
                                              )?.name
                                            }
                                          </span>
                                        </button>
                                      ))}
                                  </div>
                                ))}
                            </div>
                          ) : (
                            <Empty
                              icon={Coffee}
                              title="Vasárnap feltöltődünk."
                              text="A szalon ezen a napon zárva tart. Válassz másik napot."
                            />
                          )}
                        </div>
                      </div>
                    </>
                  )}
                  {adminTab === "guests" && (
                    <>
                      <div className="section-heading">
                        <h2>Vendégkönyv</h2>
                        <span className="muted">
                          Foglalásokból, automatikusan
                        </span>
                      </div>
                      {salonBookings.length === 0 ? (
                        <Empty
                          icon={Users}
                          title="Hamarosan megtelik élettel."
                          text="Az első foglalás után itt találod a vendégek elérhetőségeit és látogatásait."
                        />
                      ) : (
                        Array.from(
                          new Set(salonBookings.map((b) => b.email)),
                        ).map((email) => {
                          const bs = salonBookings.filter(
                              (b) => b.email === email,
                            ),
                            b = bs[bs.length - 1];
                          return (
                            <div className="list-row" key={email}>
                              <span className="guest-initial">
                                {b.name.slice(0, 2).toUpperCase()}
                              </span>
                              <div>
                                <strong>{b.name}</strong>
                                <small>
                                  {email} · {b.phone}
                                </small>
                              </div>
                              <span className="muted">
                                {
                                  bs.filter((b) => b.status === "completed")
                                    .length
                                }{" "}
                                látogatás
                              </span>
                              <button
                                className="text-link"
                                onClick={() => setDetail(b)}
                              >
                                Részletek <ChevronRight size={16} />
                              </button>
                            </div>
                          );
                        })
                      )}
                    </>
                  )}
                  {adminTab === "waitlist" && (
                    <>
                      <div className="section-heading">
                        <div>
                          <h2>A következő felszabaduló helyre.</h2>
                          <p className="muted">
                            A várólista segít feltölteni a lemondott
                            időpontokat. A megkeresés kézi; SMS és e-mail küldés
                            még nincs bekötve.
                          </p>
                        </div>
                      </div>
                      {salonWaitlist.length === 0 ? (
                        <Empty
                          icon={Clock3}
                          title="Most senki sem várakozik."
                          text="A foglalásnál a vendégek feliratkozhatnak a kívánt napra."
                        />
                      ) : (
                        salonWaitlist.map((w) => (
                          <div className="list-row" key={w.id}>
                            <Clock3 size={20} />
                            <div>
                              <strong>
                                {w.name} ·{" "}
                                {
                                  services.find((s) => s.id === w.service_id)
                                    ?.name
                                }
                              </strong>
                              <small>
                                {dayLabel(w.day)} · {w.email}
                              </small>
                            </div>
                            <button
                              className="btn secondary small"
                              onClick={() => {
                                setBooking({
                                  service: services.find(
                                    (s) => s.id === w.service_id,
                                  )!,
                                });
                              }}
                            >
                              Szabad időpontok
                            </button>
                          </div>
                        ))
                      )}
                    </>
                  )}
                  {adminTab === "rewards" && (
                    <>
                      <div className="section-heading">
                        <div>
                          <h2>Egy kis extra törődés.</h2>
                          <p className="muted">
                            Ellenőrizd a vendég kódját, majd jelöld
                            felhasználtnak. Minden jutalom egyszer használható.
                          </p>
                        </div>
                      </div>
                      {!data.adminRewards?.length ? (
                        <Empty
                          icon={Gift}
                          title="A jutalmak itt várják majd a vendégeket."
                          text="A Clubban beváltott pontok jutalomkódjai automatikusan megjelennek itt."
                        />
                      ) : (
                        data.adminRewards.map((r) => (
                          <div className="list-row" key={r.id}>
                            <Gift size={19} />
                            <div>
                              <strong>{r.title}</strong>
                              <small>
                                {r.name || "Club-tag"} · {r.cost} pont
                              </small>
                            </div>
                            <code>{r.id.slice(0, 8).toUpperCase()}</code>
                            <button
                              className="btn secondary small"
                              disabled={!!r.used_at || busy}
                              onClick={async () => {
                                setBusy(true);
                                try {
                                  await mutate({
                                    action: "consume-reward",
                                    id: r.id,
                                  });
                                  await reload();
                                  notify("A jutalmat felhasználtnak jelöltük.");
                                } catch (e) {
                                  notify((e as Error).message);
                                } finally {
                                  setBusy(false);
                                }
                              }}
                            >
                              {r.used_at ? "Felhasználva" : "Felhasználás"}
                            </button>
                          </div>
                        ))
                      )}
                    </>
                  )}
                  {adminTab === "insights" && (
                    <SalonInsights
                      bookings={salonBookings}
                      waitlist={salonWaitlist}
                      book={() => setBooking({ service: services[0] })}
                    />
                  )}
                </>
              )}
            </>
          )}
          <footer className="footer">
            <span>
              <strong>ATELIER.</strong> A jó hajnapod itt kezdődik.
            </span>
            <span>
              Budapesti időzóna · Bemutató szalon{" "}
              <span className="footer-dot">•</span> Made for your good hair
              days.
            </span>
          </footer>
        </main>
      </div>
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={19} />
          {toast}
          <button aria-label="Üzenet bezárása" onClick={() => setToast("")}>
            <X size={16} />
          </button>
        </div>
      )}
      {booking && (
        <BookingFlow
          service={booking.service}
          prior={booking.prior}
          initialStaff={booking.staffId}
          user={data.user}
          onClose={() => setBooking(null)}
          mutate={mutate}
          onSuccess={() => {
            setBooking(null);
            reload();
            navigate("bookings");
            notify(
              booking.prior
                ? "Az időpontodat módosítottuk."
                : "Az időpontod megvan. Várunk szeretettel!",
            );
          }}
        />
      )}
      {confirm && (
        <Modal
          title="Lemondod az időpontot?"
          onClose={() => setConfirm(null)}
          small
        >
          <p className="modal-description">
            {services.find((s) => s.id === confirm.service_id)?.name}
            <br />
            {dayLabel(confirm.day)} · {time(confirm.minute)}
          </p>
          <p className="muted">
            A helyed újra foglalhatóvá válik. Ha csak másik nap lenne jó,
            válaszd az időpont módosítását.
          </p>
          <div className="modal-actions">
            <button className="btn secondary" onClick={() => setConfirm(null)}>
              Megtartom
            </button>
            <button
              className="btn primary"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await mutate({ action: "cancel", id: confirm.id });
                  setConfirm(null);
                  setDetail(null);
                  reload();
                  notify("Az időpontodat lemondtuk.");
                } catch (e) {
                  notify((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? <Loader2 className="spin" size={17} /> : null} Lemondom
            </button>
          </div>
        </Modal>
      )}
      {detail && (
        <Modal
          title="Minden apró részlet."
          onClose={() => setDetail(null)}
          small
        >
          <BookingDetails
            b={detail}
            profile={data.profiles?.find((p) => p.user_id === detail.user_id)}
          />
          <div className="modal-actions">
            <button
              className="btn secondary"
              onClick={() => downloadCalendar(detail)}
            >
              <Download size={16} /> Naptárba mentem
            </button>
            {detail.status === "confirmed" && (
              <button
                className="btn secondary"
                onClick={() => setConfirm(detail)}
              >
                Lemondás
              </button>
            )}
          </div>
          {data.isAdmin && detail.status === "confirmed" && (
            <button
              className="btn primary full"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await mutate({ action: "complete", id: detail.id });
                  setDetail(null);
                  reload();
                  notify("Látogatás teljesítve. A Club-pontokat jóváírtuk.");
                } catch (e) {
                  notify((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <Check size={16} /> Látogatás teljesítve
            </button>
          )}
        </Modal>
      )}
      {panel && (
        <Modal
          title={panel === "help" ? "Jó, ha tudod." : "Ami neked fontos."}
          onClose={() => setPanel(null)}
          small
        >
          {panel === "help" ? (
            <div className="help-content">
              <h3>Így foglalhatsz</h3>
              <p>
                Válassz szolgáltatást, stylistot, napot és szabad időpontot. A
                visszaigazolás után az Időpontjaim menüben mindent megtalálsz.
              </p>
              <h3>Változott a program?</h3>
              <p>
                A foglalásodat a kezdés előtt módosíthatod vagy lemondhatod. Az
                időpontot a saját naptáradba is elmentheted.
              </p>
              <h3>Privát bemutató</h3>
              <p>
                Az árak és a csapat mintaadatok. A foglalás és a stílusprofil
                adatbázisba mentődik. Automatikus SMS, e-mail és online fizetés
                még nincs csatlakoztatva.
              </p>
              <h3>Nyitvatartás</h3>
              <p>
                Hétfő–péntek: 09:00–19:00
                <br />
                Szombat: 09:00–16:00
                <br />
                Vasárnap: zárva
                <br />
                Az alkalmak között 15 perc előkészítési időt tartunk.
              </p>
            </div>
          ) : (
            <div className="notifications">
              {upcoming.length === 0 ? (
                <Empty
                  icon={Bell}
                  title="Most minden nyugodt."
                  text="A közelgő időpontjaidat és a várólista szabad helyeit itt találod."
                />
              ) : (
                upcoming.map((b) => (
                  <button
                    className="notification-row"
                    key={b.id}
                    onClick={() => {
                      setPanel(null);
                      navigate("bookings");
                    }}
                  >
                    <CalendarDays size={19} />
                    <div>
                      <strong>Találkozunk az Atelier-ben</strong>
                      <small>
                        {dayLabel(b.day)} · {time(b.minute)}
                      </small>
                    </div>
                    <ChevronRight size={16} />
                  </button>
                ))
              )}
              {data.waitlist.length > 0 && (
                <p className="muted">
                  {data.waitlist.length} aktív várólistád van. A foglalásnál
                  ellenőrizd az újra elérhető időpontokat.
                </p>
              )}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

function PageIntro({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <div className="page-intro">
      <div>
        <div className="eyebrow">
          {eyebrow} <span>✳</span>
        </div>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
    </div>
  );
}
function Loading() {
  return (
    <div className="empty-state">
      <Loader2 className="spin" />
      <p>Hozzuk az időpontjaidat…</p>
    </div>
  );
}
function Empty({
  icon: Icon,
  title,
  text,
  action,
  actionText,
}: {
  icon: typeof CalendarDays;
  title: string;
  text: string;
  action?: () => void;
  actionText?: string;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon size={27} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && (
        <button className="btn primary" onClick={action}>
          {actionText}
          <ArrowUpRight size={17} />
        </button>
      )}
    </div>
  );
}
function Modal({
  title,
  onClose,
  children,
  small = false,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  small?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const els = Array.from(
          ref.current?.querySelectorAll<HTMLElement>(
            'button:not(:disabled),input:not(:disabled),select,textarea,a[href],[tabindex="0"]',
          ) || [],
        ).filter((e) => e.offsetParent !== null);
        if (!els.length) return;
        if (e.shiftKey && document.activeElement === els[0]) {
          e.preventDefault();
          els[els.length - 1].focus();
        } else if (
          !e.shiftKey &&
          document.activeElement === els[els.length - 1]
        ) {
          e.preventDefault();
          els[0].focus();
        }
      }
    }
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [onClose]);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={"modal " + (small ? "modal-small" : "")}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={ref}
      >
        <div className="modal-header">
          <div>
            <span className="eyebrow">ATELIER / A TE IDŐD</span>
            <h2>{title}</h2>
          </div>
          <button
            className="icon-button"
            aria-label="Bezárás"
            onClick={onClose}
          >
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
function BookingCard({
  b,
  onDetail,
  onCancel,
  onMove,
}: {
  b: Booking;
  onDetail: () => void;
  onCancel: () => void;
  onMove: () => void;
}) {
  const s = services.find((s) => s.id === b.service_id)!,
    t = team.find((t) => t.id === b.staff_id)!;
  return (
    <article className="booking-card">
      <div className="booking-date">
        <strong>{new Date(b.day + "T12:00:00").getDate()}</strong>
        <span>{dayLabel(b.day, { month: "short" })}</span>
      </div>
      <img className="booking-thumb" src={s.image} alt="" />
      <div className="booking-info">
        <span className="status confirmed">
          <span /> Visszaigazolva
        </span>
        <h3>{s.name}</h3>
        <p>
          {dayLabel(b.day, { weekday: "long" })} · {time(b.minute)}–
          {time(b.minute + b.duration)} · {t.name}
        </p>
        <strong>{money(b.price)}</strong>
      </div>
      <div className="booking-actions">
        <button className="btn secondary small" onClick={onMove}>
          Módosítás <RefreshCw size={14} />
        </button>
        <button className="text-link" onClick={onDetail}>
          Részletek <ChevronRight size={14} />
        </button>
        <button className="text-link subtle" onClick={onCancel}>
          Lemondás
        </button>
      </div>
    </article>
  );
}
function BookingDetails({
  b,
  profile,
}: {
  b: Booking;
  profile?: { hair: string; goal: string; note: string };
}) {
  return (
    <div className="booking-details">
      <div className={"status " + b.status}>
        {b.status === "confirmed"
          ? "Visszaigazolt foglalás"
          : b.status === "completed"
            ? "Teljesített látogatás"
            : "Lemondott foglalás"}
      </div>
      <h3>{services.find((s) => s.id === b.service_id)?.name}</h3>
      <p>
        <CalendarDays size={17} />
        {dayLabel(b.day)}
      </p>
      <p>
        <Clock3 size={17} />
        {time(b.minute)} – {time(b.minute + b.duration)} · budapesti idő
      </p>
      <p>
        <Scissors size={17} />
        {team.find((t) => t.id === b.staff_id)?.name}
      </p>
      <hr />
      <p>
        <strong>{b.name}</strong>
      </p>
      <p>
        {b.email}
        <br />
        {b.phone}
      </p>
      {b.note && <div className="note-box">{b.note}</div>}
      {profile && (
        <div className="guest-hair-profile">
          <span className="eyebrow">A VENDÉG STÍLUSPROFILJA</span>
          <p>
            {profile.hair} haj · {profile.goal}
          </p>
          {profile.note && <div className="note-box">{profile.note}</div>}
        </div>
      )}
      <div className="summary-total">
        <span>Teljes ár</span>
        <strong>{money(b.price)}</strong>
      </div>
      <small className="muted">
        Fizetés a szalonban · Foglalási azonosító:{" "}
        {b.id.slice(0, 8).toUpperCase()}
      </small>
    </div>
  );
}
function downloadCalendar(b: Booking) {
  // Use TZID, preserving local salon wall-clock time through DST transitions.
  const stamp = (m: number) =>
    b.day.replaceAll("-", "") + "T" + time(m).replace(":", "") + "00";
  const esc = (s: string) =>
    s
      .replaceAll("\\", "\\\\")
      .replaceAll("\n", "\\n")
      .replaceAll(",", "\\,")
      .replaceAll(";", "\\;");
  const s = services.find((s) => s.id === b.service_id);
  const content = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Atelier//Booking//HU",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:" + b.id + "@atelier",
    "DTSTAMP:" +
      new Date()
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, ""),
    "DTSTART;TZID=Europe/Budapest:" + stamp(b.minute),
    "DTEND;TZID=Europe/Budapest:" + stamp(b.minute + b.duration),
    "SUMMARY:" + esc("Atelier · " + s?.name),
    "DESCRIPTION:" +
      esc(
        "Stylist: " +
          team.find((t) => t.id === b.staff_id)?.name +
          "\nFizetés a szalonban: " +
          money(b.price),
      ),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(
      new Blob([content], { type: "text/calendar;charset=utf-8" }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = "atelier-idopont.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function BookingFlow({
  service,
  prior,
  initialStaff,
  user,
  onClose,
  mutate,
  onSuccess,
}: {
  service: Service;
  prior?: Booking;
  initialStaff?: string;
  user: Data["user"];
  onClose: () => void;
  mutate: (b: Record<string, unknown>) => Promise<any>;
  onSuccess: () => void;
}) {
  const [step, setStep] = useState(1),
    [staff, setStaff] = useState(prior?.staff_id || initialStaff || "any"),
    [day, setDay] = useState(prior?.day || nextOpenDay()),
    [slots, setSlots] = useState<{ minute: number; staffId: string }[]>([]),
    [selection, setSelection] = useState<{
      minute: number;
      staffId: string;
    } | null>(null),
    [slotsLoading, setSlotsLoading] = useState(true),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [week, setWeek] = useState(0),
    [nonce, setNonce] = useState(0),
    [name, setName] = useState(
      prior?.name || (user?.name === "Vendég" ? "" : user?.name) || "",
    ),
    [email, setEmail] = useState(prior?.email || user?.email || ""),
    [phone, setPhone] = useState(prior?.phone || ""),
    [note, setNote] = useState(prior?.note || ""),
    [accepted, setAccepted] = useState(false),
    [waitlisted, setWaitlisted] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    setSlotsLoading(true);
    setSelection(null);
    setError("");
    fetch(
      `/api/salon?action=slots&day=${day}&service=${service.id}&staff=${staff}${prior ? "&exclude=" + prior.id : ""}`,
      { signal: c.signal },
    )
      .then(async (r) => {
        const d = (await r.json()) as {
          error?: string;
          slots?: { minute: number; staffId: string }[];
        };
        if (!r.ok) throw new Error(d.error);
        setSlots(d.slots || []);
      })
      .catch((e) => {
        if (e.name !== "AbortError")
          setError("Az időpontokat most nem sikerült betölteni. Próbáld újra.");
      })
      .finally(() => {
        if (!c.signal.aborted) setSlotsLoading(false);
      });
    return () => c.abort();
  }, [day, staff, service.id, prior, nonce]);
  const uniqueSlots = Array.from(
    new Map(slots.map((s) => [s.minute, s])).values(),
  );
  const dates = Array.from({ length: 7 }, (_, i) => dayOffset(week * 7 + i));
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!selection) return;
    setBusy(true);
    setError("");
    try {
      await mutate({
        action: prior ? "reschedule" : "book",
        id: prior?.id,
        serviceId: service.id,
        staffId: selection.staffId,
        day,
        minute: selection.minute,
        name,
        email,
        phone,
        note,
      });
      onSuccess();
    } catch (e) {
      setError((e as Error).message);
      if ((e as Error).message.includes("közben")) {
        setStep(2);
        setNonce((n) => n + 1);
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={
        prior
          ? "Egy új időpont, ugyanaz az énidő."
          : "Itt kezdődik a jó hajnapod."
      }
      onClose={onClose}
    >
      <div className="booking-layout">
        <div className="flow-main">
          <div className="mobile-service-summary">
            <div>
              <strong>{service.name}</strong>
              <small>{service.duration} perc · teljes csomagár</small>
            </div>
            <b>{money(service.price)}</b>
          </div>
          <div className="flow-steps">
            {["Stylist", "Időpont", "Véglegesítés"].map((s, i) => (
              <button
                key={s}
                disabled={i + 1 > step}
                className={
                  step === i + 1 ? "active" : step > i + 1 ? "completed" : ""
                }
                onClick={() => setStep(i + 1)}
              >
                <span>{step > i + 1 ? <Check size={12} /> : i + 1}</span>
                {s}
              </button>
            ))}
          </div>
          {step === 1 && (
            <div className="flow-step">
              <span className="eyebrow">01 / AKIRE RÁBÍZOD</span>
              <h3>Kivel találkoznál?</h3>
              <p className="muted">
                Mindannyian a legjobbat hozzuk ki a hajadból.
              </p>
              <div className="stylist-options">
                <button
                  className={
                    "stylist-option " + (staff === "any" ? "selected" : "")
                  }
                  onClick={() => setStaff("any")}
                >
                  <span className="any-stylist">
                    <Sparkles size={23} />
                  </span>
                  <div>
                    <strong>Rátok bízom</strong>
                    <small>A legtöbb szabad időpont</small>
                  </div>
                  <span className="radio-check">
                    {staff === "any" && <Check size={13} />}
                  </span>
                </button>
                {team
                  .filter((t) => service.staff.includes(t.id))
                  .map((t) => (
                    <button
                      key={t.id}
                      className={
                        "stylist-option " + (staff === t.id ? "selected" : "")
                      }
                      onClick={() => setStaff(t.id)}
                    >
                      <img src={t.image} alt="" />
                      <div>
                        <strong>{t.name}</strong>
                        <small>{t.role}</small>
                      </div>
                      <span className="radio-check">
                        {staff === t.id && <Check size={13} />}
                      </span>
                    </button>
                  ))}
              </div>
              <button className="btn primary full" onClick={() => setStep(2)}>
                Nézzük az időpontokat <ArrowRight size={17} />
              </button>
            </div>
          )}
          {step === 2 && (
            <div className="flow-step">
              <span className="eyebrow">02 / HELY AZ ÉNIDŐNEK</span>
              <h3>Mikor lenne jó?</h3>
              <div className="day-picker-heading">
                <button
                  className="icon-button"
                  aria-label="Előző hét"
                  disabled={week === 0}
                  onClick={() => setWeek((w) => w - 1)}
                >
                  <ChevronLeft size={18} />
                </button>
                <strong>
                  {dayLabel(dates[0], { month: "long", year: "numeric" })}
                </strong>
                <button
                  className="icon-button"
                  aria-label="Következő hét"
                  disabled={week >= 12}
                  onClick={() => setWeek((w) => w + 1)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
              <div className="day-picker">
                {dates.map((d) => (
                  <button
                    key={d}
                    className={day === d ? "selected" : ""}
                    disabled={!hours(d) || d > dayOffset(90)}
                    onClick={() => setDay(d)}
                  >
                    <small>
                      {d === localDay()
                        ? "Ma"
                        : dayLabel(d, { weekday: "short" })}
                    </small>
                    <strong>{new Date(d + "T12:00:00").getDate()}</strong>
                    <i />
                  </button>
                ))}
              </div>
              <label className="exact-date">
                Vagy válassz dátumot{" "}
                <input
                  type="date"
                  aria-label="Foglalás dátuma"
                  value={day}
                  min={localDay()}
                  max={dayOffset(90)}
                  onChange={(e) => e.target.value && setDay(e.target.value)}
                />
              </label>
              <div className="slot-heading">
                <strong>Szabad kezdési időpontok</strong>
                <small>{service.duration} perc + 15 perc előkészítés</small>
              </div>
              {slotsLoading ? (
                <div className="slots-loading">
                  <Loader2 className="spin" size={22} /> Szabad időpontok
                  keresése…
                </div>
              ) : uniqueSlots.length > 0 ? (
                <div className="time-slots">
                  {uniqueSlots.map((s) => (
                    <button
                      key={s.minute}
                      className={
                        selection?.minute === s.minute ? "selected" : ""
                      }
                      onClick={() => setSelection(s)}
                    >
                      {time(s.minute)}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="no-slots">
                  <Clock3 size={23} />
                  <strong>
                    {hours(day)
                      ? "Erre a napra elfogytak az időpontok."
                      : "Ezen a napon a szalon zárva tart."}
                  </strong>
                  <p>Válassz másik napot, vagy iratkozz fel a várólistára.</p>
                </div>
              )}
              {error && (
                <p className="form-error" role="alert">
                  {error}{" "}
                  <button onClick={() => setNonce((n) => n + 1)}>
                    Újrapróbálás
                  </button>
                </p>
              )}
              <div className="waitlist-callout">
                <Sparkles size={17} />
                <p>
                  Másik időpontot szeretnél?
                  <small>A várólistán jelezheted az igényedet.</small>
                </p>
                <button
                  disabled={busy || waitlisted || !hours(day)}
                  onClick={async () => {
                    setBusy(true);
                    setError("");
                    try {
                      await mutate({
                        action: "waitlist",
                        serviceId: service.id,
                        staffId: staff,
                        day,
                        email: email || user?.email,
                        name: name || user?.name,
                      });
                      setWaitlisted(true);
                    } catch (e) {
                      setError((e as Error).message);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {waitlisted ? (
                    <>
                      <Check size={14} /> Feliratkozva
                    </>
                  ) : (
                    "Feliratkozom"
                  )}
                </button>
              </div>
              <button
                className="btn primary full"
                disabled={!selection}
                onClick={() => setStep(3)}
              >
                Tovább a részletekhez <ArrowRight size={17} />
              </button>
              <small className="timezone-note">
                Minden időpont budapesti idő szerint értendő.
              </small>
            </div>
          )}
          {step === 3 && (
            <form className="flow-step" onSubmit={submit}>
              <span className="eyebrow">03 / MÁR CSAK EGY KATTINTÁS</span>
              <h3>Várunk szeretettel.</h3>
              <p className="muted">
                Ellenőrizd a részleteket, és már meg is van az időpontod.
              </p>
              <div className="final-confirmation">
                <CalendarDays size={18} />
                <div>
                  <strong>
                    {dayLabel(day)} · {selection && time(selection.minute)}
                  </strong>
                  <small>
                    {service.name} ·{" "}
                    {team.find((t) => t.id === selection?.staffId)?.name}
                  </small>
                </div>
                <b>{money(service.price)}</b>
              </div>
              <label className="form-label">
                Teljes név
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  autoComplete="name"
                  placeholder="Hogy szólíthatunk?"
                  onChange={(e) => setName(e.target.value)}
                  readOnly={!!prior}
                />
              </label>
              <div className="form-two">
                <label className="form-label">
                  E-mail-cím
                  <input
                    required
                    type="email"
                    maxLength={200}
                    value={email}
                    autoComplete="email"
                    placeholder="vendeg@example.invalid"
                    onChange={(e) => setEmail(e.target.value)}
                    readOnly={!!prior}
                  />
                </label>
                <label className="form-label">
                  Telefonszám
                  <input
                    required
                    type="tel"
                    maxLength={30}
                    minLength={7}
                    value={phone}
                    autoComplete="tel"
                    placeholder="+36 30 123 4567"
                    onChange={(e) => setPhone(e.target.value)}
                    readOnly={!!prior}
                  />
                </label>
              </div>
              <label className="form-label">
                Van valami, amiről jó, ha tudunk? <span>opcionális</span>
                <textarea
                  maxLength={1000}
                  rows={3}
                  value={note}
                  placeholder="Elképzelés, kérdés, különleges igény…"
                  onChange={(e) => setNote(e.target.value)}
                  readOnly={!!prior}
                />
              </label>
              <label className="checkbox-label">
                <input
                  required
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                />
                <span>
                  Ez egy CodNest Technology portfóliódemó. Kitalált adatokkal
                  próbálom ki; a foglalás csak a böngészőmben tárolódik.
                </span>
              </label>
              {!user && (
                <div className="signin-callout">
                  A foglalás mentéséhez bejelentkezés szükséges.
                  <a
                    className="btn secondary small"
                    href="/signin-with-chatgpt?return_to=/"
                    target="_top"
                  >
                    Bejelentkezés <LogIn size={16} />
                  </a>
                </div>
              )}
              {error && (
                <p role="alert" className="form-error">
                  {error}
                </p>
              )}
              <button
                className="btn primary full"
                type="submit"
                disabled={busy || !accepted || !user}
              >
                {busy ? (
                  <Loader2 className="spin" size={18} />
                ) : (
                  <CheckCircle2 size={18} />
                )}{" "}
                {prior ? "Módosítás véglegesítése" : "Lefoglalom az időpontot"}
              </button>
              <div className="payment-note">
                <Check size={14} /> Nincs előleg. Nincs foglalási díj.
              </div>
            </form>
          )}
        </div>
        <aside className="flow-summary">
          <img src={service.image} alt={service.name} />
          <span className="eyebrow">A TE VÁLASZTÁSOD</span>
          <h3>{service.name}</h3>
          <p>{service.desc}</p>
          <div className="summary-line">
            <Clock3 size={16} />
            <span>{service.duration} perc énidő</span>
          </div>
          <div className="summary-line">
            <Scissors size={16} />
            <span>
              {team.find((t) => t.id === (selection?.staffId || staff))?.name ||
                "Az első elérhető stylist"}
            </span>
          </div>
          {step >= 2 && (
            <div className="summary-line">
              <CalendarDays size={16} />
              <span>
                {dayLabel(day, { month: "long", day: "numeric" })}
                {selection ? " · " + time(selection.minute) : ""}
              </span>
            </div>
          )}
          <div className="summary-total">
            <span>Összesen</span>
            <strong>{money(service.price)}</strong>
          </div>
          <div className="summary-footer">
            <Leaf size={20} />
            <p>
              Minden rólad szól.
              <br />
              <small>A kávét már mi készítjük.</small>
            </p>
          </div>
        </aside>
      </div>
    </Modal>
  );
}

function ProfileEditor({
  profile,
  favorites,
  user,
  save,
}: {
  profile: Profile | null;
  favorites: string[];
  user: boolean;
  save: (p: { hair: string; goal: string; note: string }) => Promise<void>;
}) {
  const [hair, setHair] = useState(profile?.hair || "Hullámos"),
    [goal, setGoal] = useState(profile?.goal || "Egészséges, fényes haj"),
    [note, setNote] = useState(profile?.note || ""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    if (profile) {
      setHair(profile.hair);
      setGoal(profile.goal);
      setNote(profile.note);
    }
  }, [profile]);
  return (
    <form
      className="white-card profile-editor"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);
        try {
          await save({ hair, goal, note });
        } catch (e) {
          setError((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="section-heading">
        <h2>Az én hajprofilom</h2>
        <Scissors size={22} />
      </div>
      <label className="form-label">
        Milyen a hajad?
        <select value={hair} onChange={(e) => setHair(e.target.value)}>
          {["Egyenes", "Hullámos", "Göndör", "Nagyon göndör"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label className="form-label">
        Mi a fő célod?
        <select value={goal} onChange={(e) => setGoal(e.target.value)}>
          {[
            "Egészséges, fényes haj",
            "Új fazon, új lendület",
            "Természetes színátmenetek",
            "Volumen és tartás",
            "Könnyen kezelhető frizura",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label className="form-label">
        Amit a stylistodnak tudnia érdemes
        <textarea
          rows={5}
          maxLength={1000}
          value={note}
          placeholder="Korábbi festések, kedvenc színek, érzékenységek, vagy bármi, ami fontos neked…"
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <p className="muted small-text">
        A profilodat te és a szalon kezelője használja a személyesebb
        szolgáltatáshoz.
      </p>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="btn primary" disabled={busy || !user}>
        {busy ? <Loader2 className="spin" size={17} /> : <Check size={17} />}{" "}
        Profil mentése
      </button>
      {!user && (
        <p className="muted small-text">A profil mentéséhez jelentkezz be.</p>
      )}
    </form>
  );
}
function AdminStats({ bookings, day }: { bookings: Booking[]; day: string }) {
  const bs = bookings.filter((b) => b.day === day && b.status !== "cancelled"),
    h = hours(day);
  const occupancy = h
    ? Math.round(
        (bs.reduce((n, b) => n + b.duration + 15, 0) /
          (team.length * (h.close - h.open))) *
          100,
      )
    : 0;
  return (
    <div className="stat-grid">
      {[
        {
          title: "Foglalások a napon",
          value: String(bs.length),
          sub: "Visszaigazolt és teljesített",
          icon: CalendarDays,
        },
        {
          title: "Tervezett bevétel",
          value: money(bs.reduce((n, b) => n + b.price, 0)),
          sub: "A kiválasztott nap foglalásai",
          icon: TrendingUp,
        },
        {
          title: "Napi kihasználtság",
          value: occupancy + "%",
          sub: "Előkészítési idővel együtt",
          icon: Clock3,
        },
        {
          title: "Teljesített látogatások",
          value: String(
            bookings.filter((b) => b.status === "completed").length,
          ),
          sub: "Összes eddigi látogatás",
          icon: Users,
        },
      ].map((s) => (
        <div className="stat-card" key={s.title}>
          <div>
            <span>{s.title}</span>
            <s.icon size={19} />
          </div>
          <strong>{s.value}</strong>
          <small>{s.sub}</small>
        </div>
      ))}
    </div>
  );
}
function SalonInsights({
  bookings,
  waitlist,
  book,
}: {
  bookings: Booking[];
  waitlist: Wait[];
  book: () => void;
}) {
  const done = bookings.filter((b) => b.status === "completed"),
    tot = done.reduce((n, b) => n + b.price, 0),
    week = Array.from({ length: 7 }, (_, i) => dayOffset(i));
  const counts = week.map(
      (d) =>
        bookings.filter((b) => b.day === d && b.status !== "cancelled").length,
    ),
    max = Math.max(1, ...counts);
  return (
    <>
      <div className="insights-grid">
        <div className="white-card">
          <div className="section-heading">
            <h2>A következő 7 nap</h2>
            <span className="muted">Foglalásszám</span>
          </div>
          <div className="bar-chart">
            {week.map((d, i) => (
              <div key={d}>
                <strong>{counts[i]}</strong>
                <div className="bar-track">
                  <span style={{ height: (counts[i] / max) * 100 + "%" }} />
                </div>
                <small>{dayLabel(d, { weekday: "short" })}</small>
              </div>
            ))}
          </div>
        </div>
        <div className="white-card insight-total">
          <span className="eyebrow">AMIT EDDIG ELÉRTETEK</span>
          <h2>{money(tot)}</h2>
          <p>
            Teljesített szolgáltatások összértéke.
            <br />A tervezett bevétel külön szerepel a napi nézetben.
          </p>
          <div className="summary-total">
            <span>Átlagos látogatási érték</span>
            <strong>
              {money(done.length ? Math.round(tot / done.length) : 0)}
            </strong>
          </div>
        </div>
      </div>
      <div className="opportunity-card">
        <span className="extra-icon">
          <Sparkles size={25} />
        </span>
        <div>
          <span className="eyebrow">SZALON PULZUS</span>
          <h3>
            {waitlist.length
              ? "A várólistád új lehetőségeket rejt."
              : "Minden szabad hely egy új lehetőség."}
          </h3>
          <p>
            {waitlist.length
              ? `${waitlist.length} vendég vár időpontra. Lemondás esetén nézd át az igényeiket, és egyeztess velük.`
              : "Az új foglalások és a várólista alapján itt segítünk átlátni a szalonod ritmusát."}
          </p>
        </div>
        <button className="btn secondary" onClick={book}>
          Új foglalás <Plus size={16} />
        </button>
      </div>
      <section className="spaced">
        <h2>A szolgáltatásaid teljesítménye</h2>
        {services.map((s) => {
          const bs = done.filter((b) => b.service_id === s.id);
          return (
            <div className="list-row" key={s.id}>
              <Scissors size={17} />
              <div>
                <strong>{s.name}</strong>
                <small>{bs.length} teljesített alkalom</small>
              </div>
              <strong>{money(bs.reduce((n, b) => n + b.price, 0))}</strong>
            </div>
          );
        })}
      </section>
    </>
  );
}
