import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider } from './firebase.jsx';
import { initFcm } from './fcm.jsx';

const ROLES = ['Android', 'Backend', 'Frontend', 'UI/UX', 'Flutter', 'Data', 'Testing', 'Project Manager'];
const CATEGORIES = ['مشروع تخرج', 'هندسة برمجيات', 'تطبيقات موبايل', 'ذكاء اصطناعي', 'قواعد بيانات', 'أخرى'];
const SEAT_LABEL = { AVAILABLE: 'متاح', PENDING: 'قيد المراجعة', BOOKED: 'محجوز', LOCKED: 'مقفل' };

const ICON_PATHS = {
  home: 'M3 11.5 12 4l9 7.5M5.5 10v10h13V10M9.5 20v-6h5v6',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm3.5-12.5-2 5-5 2 2-5 5-2Z',
  people: 'M8.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7 0a3.5 3.5 0 1 0-1.6-6.6M3 20c.6-3.4 2.8-5 5.5-5S13.4 16.6 14 20m1.5-4.6c2.4.2 4 1.7 4.5 4.6',
  user: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10c.8-3.8 3.6-5.5 7-5.5s6.2 1.7 7 5.5',
  bell: 'M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15L6 16Zm4.5 6a2 2 0 0 0 3 0',
  chat: 'M4 5h16v11H9l-5 4V5Zm4 4h8M8 12h5',
  search: 'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm4.5 10.5L21 21',
  sliders: 'M5 7h9m4 0h1M5 12h3m4 0h7M5 17h11m4 0h0M14 4.5v5M8 9.5v5M16 14.5v5',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z',
  plus: 'M12 5v14M5 12h14',
  check: 'm4.5 12.5 5 5 10-11',
  calendar: 'M5 6h14a1 1 0 0 1 1 1v13H4V7a1 1 0 0 1 1-1Zm-1 4h16M8 3v4m8-4v4',
  doc: 'M7 3h7l4 4v14H7V3Zm7 0v4h4M10 12h5m-5 4h5',
  link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 1 0-6-6l-1.5 1.5M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 1 0 6 6l1.5-1.5',
  shield: 'M12 3 5 5.5V11c0 4.5 3 8 7 10 4-2 7-5.5 7-10V5.5L12 3Zm-3 9 2.2 2.2L15.5 10',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4 3a8.6 8.6 0 0 0 .3-2.3l2-1.5-2-3.4-2.3 1a8.7 8.7 0 0 0-2-1.2L14.9 3h-4L10.5 8a8.7 8.7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5c0 .8.1 1.6.3 2.3L4.6 17l2 3.4 2.3-1a8.7 8.7 0 0 0 2 1.2l.4 2.4h4l.4-2.4a8.7 8.7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.6Z',
  logout: 'M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3m6 14 5-5-5-5m5 5H9',
  mic: 'M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Zm6-3a6 6 0 0 1-12 0m6 6v3',
  mail: 'M4 6h16v12H4V6Zm0 1 8 6 8-6',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3m-12 0h14v10H5V11Zm7 4v3',
  eye: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Zm9 2.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v5l3.5 2',
  trash: 'M4 7h16M9 7V4h6v3m-8 0 1 14h8l1-14M10 11v6m4-6v6',
  refresh: 'M20 12a8 8 0 1 1-2.3-5.6M20 3v5h-5',
  list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm7 11 .9 2.6L22.5 17.5l-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9L19 14Z',
  pin: 'M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  send: 'M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z',
  edit: 'M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3Zm11-13 3 3',
  save: 'M5 3h12l4 4v14H5V3Zm3 0v6h9V3M8 21v-7h8v7',
  grad: 'm12 5 10 5-10 5L2 10l10-5Zm-6 8v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5',
  code: 'm8 8-4 4 4 4m8-8 4 4-4 4',
  external: 'M14 4h6v6m0-6L11 13M20 14v6H4V4h6',
  hourglass: 'M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9m8-18c0 5-8 6-8 9s8 4 8 9',
  megaphone: 'm4 11 14-6v14L4 13v-2Zm0 2v5h3v-6M18 9a4 4 0 0 1 0 6',
};
function Icon({ name, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICON_PATHS[name] || ICON_PATHS.home} />
    </svg>
  );
}
function Chair({ size = 72, filled = true }) {
  return (
    <svg width={size} height={size * 0.82} viewBox="0 0 100 82" aria-hidden="true">
      <ellipse cx="50" cy="38" rx="46" ry="17" fill="none" stroke="#2fb3a6" strokeWidth="3" />
      <rect x="30" y="6" width="40" height="36" rx="8" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="3" />
      <rect x="18" y="44" width="64" height="11" rx="5.5" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="3" />
      <path d="M32 56 20 76M68 56l12 20" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

function avatarSrc(person) {
  const b64 = person?.photoBase64 || person?.senderPhotoBase64;
  if (b64) return b64.startsWith('data:') ? b64 : `data:image/jpeg;base64,${b64}`;
  return person?.photoURL || person?.senderPhotoURL || '';
}
function Avatar({ person, name, className = '' }) {
  const src = avatarSrc(person);
  const initial = (name || person?.name || person?.senderName || '؟').trim().charAt(0) || '؟';
  if (src) return <img className={`avatar-img ${className}`} src={src} alt="" />;
  return <span className={`avatar-initial ${className}`}>{initial}</span>;
}

function Splash() {
  return (
    <div className="splash-screen">
      <div className="splash-logo"><Chair size={118} /></div>
      <h1>Team<span>Seat</span></h1>
      <p>.Find your team<br />.Take your seat</p>
      <div className="splash-dots"><i /><i className="on" /><i /></div>
    </div>
  );
}

function useCollection(ref, deps = []) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!ref) return undefined;
    const unsub = onSnapshot(ref, (snap) => {
      setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setError('');
    }, (e) => setError(e.message));
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { items, error };
}

async function notify(uid, title, message, type, teamId = '') {
  if (!uid) return;
  try {
    await addDoc(collection(db, 'users', uid, 'notifications'), {
      title, message, type, teamId, isRead: false, createdAt: Date.now(),
    });
  } catch (_) { /* الإشعار مش أساسي لنجاح العملية */ }
}

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [tab, setTab] = useState('home');
  const [screen, setScreen] = useState(null); // {name, teamId}
  const [dark, setDark] = useState(() => localStorage.getItem('teamseat-dark') === '1');
  const [toast, setToast] = useState('');
  const [splash, setSplash] = useState(true);
  useEffect(() => { const t = setTimeout(() => setSplash(false), 1900); return () => clearTimeout(t); }, []);

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setAuthReady(true); if (u) initFcm(u.uid); }), []);
  useEffect(() => {
    document.body.classList.toggle('dark', dark);
    localStorage.setItem('teamseat-dark', dark ? '1' : '0');
  }, [dark]);
  useEffect(() => {
    if (!user) { setProfile(null); return undefined; }
    return onSnapshot(doc(db, 'users', user.uid), (snap) => {
      setProfile(snap.exists() ? { id: snap.id, photoURL: user.photoURL || '', ...snap.data(), photoURL: snap.data().photoURL || user.photoURL || '' } : null);
    });
  }, [user]);

  const teamsQ = useMemo(() => (user ? collection(db, 'teams') : null), [user]);
  const seatsQ = useMemo(() => (user ? collection(db, 'seats') : null), [user]);
  const { items: teams } = useCollection(teamsQ, [!!user]);
  const { items: seats } = useCollection(seatsQ, [!!user]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3200); };
  const openTeam = (teamId) => setScreen({ name: 'team', teamId });
  const myTeam = teams.find((t) => t.id === profile?.currentTeamId)
    || teams.find((t) => t.leaderId === user?.uid)
    || teams.find((t) => (t.memberIds || []).includes(user?.uid));

  if (!authReady || splash) return <div className="phone"><Splash /></div>;
  if (!user) return <div className="phone"><AuthScreen showToast={showToast} />{toast && <div className="toast">{toast}</div>}</div>;

  return (
    <div className="phone">

      <main className="content">
        {screen?.name === 'team' && (
          <TeamScreen team={teams.find((t) => t.id === screen.teamId)} seats={seats.filter((s) => s.teamId === screen.teamId)}
            user={user} profile={profile} allSeats={seats} back={() => setScreen(null)} showToast={showToast}
            goWorkspace={() => { setScreen(null); setTab('workspace'); }} />
        )}
        {screen?.name === 'create' && (
          <CreateTeam user={user} profile={profile} back={() => setScreen(null)} showToast={showToast}
            done={(id) => { setScreen({ name: 'team', teamId: id }); }} />
        )}
        {screen?.name === 'notifications' && <Notifications user={user} back={() => setScreen(null)} openTeam={openTeam} />}
        {screen?.name === 'applications' && (
          <MyApplications user={user} seats={seats} teams={teams} back={() => setScreen(null)} openTeam={openTeam} showToast={showToast} />
        )}
        {screen?.name === 'admin' && <Admin back={() => setScreen(null)} teams={teams} showToast={showToast} />}

        {!screen && tab === 'home' && (
          <Home teams={teams} seats={seats} profile={profile} openTeam={openTeam}
            create={() => setScreen({ name: 'create' })} explore={() => setTab('explore')}
            notifications={() => setScreen({ name: 'notifications' })}
            applications={() => setScreen({ name: 'applications' })}
            chat={() => { setTab('workspace'); }} />
        )}
        {!screen && tab === 'explore' && <Explore teams={teams} seats={seats} openTeam={openTeam} />}
        {!screen && tab === 'workspace' && (
          <Workspace team={myTeam} seats={seats.filter((s) => s.teamId === myTeam?.id)} user={user} profile={profile}
            allSeats={seats} teams={teams} showToast={showToast} explore={() => setTab('explore')}
            create={() => setScreen({ name: 'create' })} />
        )}
        {!screen && tab === 'profile' && (
          <Profile user={user} profile={profile} showToast={showToast}
            applications={() => setScreen({ name: 'applications' })}
            notifications={() => setScreen({ name: 'notifications' })}
            admin={() => setScreen({ name: 'admin' })} dark={dark} toggleDark={() => setDark(!dark)} />
        )}
      </main>

      <nav className="bottomnav">
        {[['home', 'home', 'الرئيسية'], ['explore', 'compass', 'استكشاف'], ['workspace', 'people', 'فريقي'], ['profile', 'user', 'حسابي']].map(([key, icon, label]) => (
          <button key={key} className={tab === key && !screen ? 'active' : ''} onClick={() => { setTab(key); setScreen(null); }} aria-label={label}>
            <Icon name={icon} size={25} />{tab === key && !screen && <span>{label}</span>}
          </button>
        ))}
      </nav>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function AuthScreen({ showToast }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', studentId: '', email: '', password: '', roleTag: 'Android', githubUrl: '', linkedinUrl: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const ensureProfile = async (u, extra = {}) => {
    const ref = doc(db, 'users', u.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: u.uid, name: extra.name || u.displayName || 'طالب', studentId: extra.studentId || '',
        email: u.email || '', roleTag: extra.roleTag || 'Android', currentTeamId: null,
        githubUrl: extra.githubUrl || '', linkedinUrl: extra.linkedinUrl || '',
        isLeader: false, avatarEmoji: '👨‍💻', major: 'علوم حاسب (Computer Science)',
        isBanned: false, isAdmin: false, photoBase64: '',
      });
    }
  };

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, form.email.trim(), form.password);
        await ensureProfile(cred.user, form);
        showToast('تم إنشاء الحساب، أهلًا بيك في TeamSeat');
      } else {
        const cred = await signInWithEmailAndPassword(auth, form.email.trim(), form.password);
        await ensureProfile(cred.user);
      }
    } catch (err) { showToast(authError(err)); }
    setBusy(false);
  };
  const google = async () => {
    setBusy(true);
    try { const cred = await signInWithPopup(auth, googleProvider); await ensureProfile(cred.user); }
    catch (err) { showToast(authError(err)); }
    setBusy(false);
  };

  const [showPass, setShowPass] = useState(false);
  return (
    <div className="auth">
      <div className="auth-logo"><Chair size={54} filled={false} /></div>
      <h1 className="auth-brand">Team<span>Seat</span></h1>
      <h2 className="auth-welcome">{mode === 'login' ? 'Welcome Back!' : 'Create Account'}</h2>
      <p className="auth-sub">{mode === 'login' ? 'Sign in to continue' : 'Sign up to find your team'}</p>
      <form onSubmit={submit} className="auth-card">
        {mode === 'register' && (<>
          <label className="field"><Icon name="user" size={20} /><input required value={form.name} onChange={set('name')} placeholder="Full Name" /></label>
          <label className="field"><Icon name="list" size={20} /><input required value={form.studentId} onChange={set('studentId')} inputMode="numeric" placeholder="Student ID" /></label>
          <label className="field"><Icon name="grad" size={20} />
            <select value={form.roleTag} onChange={set('roleTag')}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
          </label>
          <label className="field"><Icon name="code" size={20} /><input value={form.githubUrl} onChange={set('githubUrl')} placeholder="GitHub URL" /></label>
          <label className="field"><Icon name="link" size={20} /><input value={form.linkedinUrl} onChange={set('linkedinUrl')} placeholder="LinkedIn URL" /></label>
        </>)}
        <label className="field"><Icon name="mail" size={20} /><input required type="email" value={form.email} onChange={set('email')} placeholder="Email or Student ID" /></label>
        <label className="field"><Icon name="lock" size={20} />
          <input required type={showPass ? 'text' : 'password'} value={form.password} onChange={set('password')} placeholder="Password" />
          <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)} aria-label="إظهار كلمة المرور"><Icon name="eye" size={20} /></button>
        </label>
        {mode === 'login' && <div className="forgot">Forgot Password?</div>}
        <button className="btn navy-btn" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log In' : 'Sign Up'}</button>
        <div className="or-row"><span>or</span></div>
        <button type="button" className="btn google-btn" onClick={google} disabled={busy}>
          <span className="g-logo">G</span> Continue with Google
        </button>
      </form>
      <p className="auth-switch">
        {mode === 'login'
          ? <>Don’t have an account? <button onClick={() => setMode('register')}>Sign Up</button></>
          : <>Already have an account? <button onClick={() => setMode('login')}>Log In</button></>}
      </p>
    </div>
  );
}

function authError(err) {
  const code = err?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password')) return 'البريد أو كلمة المرور غلط';
  if (code.includes('email-already-in-use')) return 'البريد ده مسجل قبل كده، سجّل دخول';
  if (code.includes('weak-password')) return 'كلمة المرور ضعيفة، خليها 6 حروف على الأقل';
  if (code.includes('popup-closed')) return 'اتقفلت نافذة Google قبل ما تكمل';
  return 'حصلت مشكلة، حاول تاني';
}

function seatStats(team, seats) {
  const mine = seats.filter((s) => s.teamId === team.id);
  return {
    total: team.totalSeats || mine.length || 0,
    available: mine.filter((s) => s.status === 'AVAILABLE').length,
    booked: mine.filter((s) => s.status === 'BOOKED').length,
    pending: mine.filter((s) => s.status === 'PENDING').length,
  };
}

function TeamCard({ team, seats, openTeam }) {
  const st = seatStats(team, seats);
  return (
    <div className="card team-card">
      <div className="team-card-top">
        <span className="avail-chip"><Icon name="people" size={15} /> متاح {st.available} مقاعد</span>
        <span className="cat-chip">{team.isLocked ? 'مقفل' : team.isCompleted ? 'تم تنفيذه' : team.category}</span>
      </div>
      <div className="team-card-body">
        <div className="team-icon-tile"><Icon name="pin" size={38} /><i /></div>
        <div className="team-card-text">
          <strong dir="auto">{team.projectName} <span className="chev">‹</span></strong>
          <p className="muted clamp">{team.description}</p>
          <div className="leader-row">
            <span className="leader-name"><Icon name="user" size={15} /> {team.leaderName || '—'}</span>
            <span className="progress"><i style={{ width: `${st.total ? (st.booked / st.total) * 100 : 0}%` }} /></span>
            <span className="members-count">أعضاء {st.booked} / {st.total}</span>
          </div>
        </div>
      </div>
      <button className="btn details-btn" onClick={() => openTeam(team.id)}>عرض التفاصيل ←</button>
    </div>
  );
}


function Home({ teams, seats, profile, openTeam, create, explore, notifications, applications, chat }) {
  const [filter, setFilter] = useState('الكل');
  const open = teams.filter((t) => !t.isCompleted && !t.isLocked);
  const needing = teams.filter((t) => seatStats(t, seats).available > 0);
  const shown = teams.filter((t) => {
    if (filter === 'متاح الآن') return seatStats(t, seats).available > 0 && !t.isCompleted;
    if (filter === 'مكتمل') return t.isLocked || seatStats(t, seats).available === 0;
    if (filter === 'تم تنفيذه') return t.isCompleted;
    return true;
  });
  const firstName = profile?.name?.split(' ')[0] || '';
  return (
    <section className="home-screen">
      <header className="home-head">
        <div className="home-user">
          <div className="avatar-ring"><Avatar person={profile} /><i /></div>
          <div>
            <strong>أهلًا، {firstName} 👋</strong>
            <small>{profile?.roleTag || 'Developer'}</small>
          </div>
        </div>
        <div className="home-actions">
          <button className="pill-btn" onClick={applications}><Icon name="list" size={18} /> طلباتي</button>
          <button className="circle-btn" onClick={chat} aria-label="الشات"><Icon name="chat" size={21} /></button>
          <button className="circle-btn" onClick={notifications} aria-label="الإشعارات"><Icon name="bell" size={21} /></button>
        </div>
      </header>

      <button className="search-bar" onClick={explore}>
        <Icon name="search" size={21} />
        <span>ابحث عن مشروع، مادة، أو تخصص...</span>
        <Icon name="sliders" size={21} />
      </button>

      <div className="chips-row home-chips">
        {['الكل', 'متاح الآن', 'مكتمل', 'تم تنفيذه'].map((c) => (
          <button key={c} className={`chip-btn ${filter === c ? 'active' : ''}`} onClick={() => setFilter(c)}>
            {c}{c === 'متاح الآن' && <i className="green-dot" />}{c === 'مكتمل' && <Icon name="check" size={15} />}
          </button>
        ))}
      </div>

      <div className="stat-row">
        <button className="stat-card" onClick={explore}>
          <span className="stat-num">{open.length} <Icon name="folder" size={20} /></span>
          <span className="stat-label">مشروع متاح</span>
          <span className="stat-chev">‹</span>
        </button>
        <button className="stat-card" onClick={explore}>
          <span className="stat-num">{needing.length} <Icon name="people" size={20} /></span>
          <span className="stat-label">تيمات محتاجة أعضاء</span>
          <span className="stat-chev">‹</span>
        </button>
      </div>

      <div className="section-head">
        <h3><Icon name="spark" size={19} /> مشاريع مقترحة ليك</h3>
        <button onClick={explore}>شوف الكل ←</button>
      </div>
      {shown.length === 0 && <p className="empty">لسه مفيش فرق هنا. اعمل أول فريق.</p>}
      {shown.map((t) => <TeamCard key={t.id} team={t} seats={seats} openTeam={openTeam} />)}

      <button className="btn create-fab" onClick={create}><Icon name="plus" size={20} /> إنشاء فريق</button>
    </section>
  );
}


function Explore({ teams, seats, openTeam }) {
  const [q, setQ] = useState('');
  const [role, setRole] = useState('الكل');
  const filtered = teams.filter((t) => {
    const text = `${t.projectName} ${t.description} ${t.category} ${t.leaderName}`.toLowerCase();
    if (q && !text.includes(q.toLowerCase())) return false;
    if (role !== 'الكل') {
      const hasRole = seats.some((s) => s.teamId === t.id && s.roleRequired?.toLowerCase().includes(role.toLowerCase()));
      if (!hasRole && !text.includes(role.toLowerCase())) return false;
    }
    return true;
  });
  return (
    <section>
      <div className="screen-head">
        <div>
          <h2>دوّر على تيمك</h2>
          <p>ابحث بالمشروع، المادة أو التخصص اللي بتحبه</p>
        </div>
        <span className="circle-btn static"><Icon name="search" size={20} /></span>
      </div>
      <label className="search-bar input-bar">
        <Icon name="search" size={21} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="اكتب اسم مشروع، مادة، أو تخصص..." />
      </label>
      <div className="chips-row">
        {['الكل', 'Android', 'Backend', 'UI/UX', 'Flutter'].map((c) => (
          <button key={c} className={`chip-btn ${role === c ? 'active' : ''}`} onClick={() => setRole(c)}>{c}</button>
        ))}
      </div>
      <div className="section-head">
        <h3>النتائج المطابقة</h3>
        <span className="count-chip">{filtered.length} تيمات</span>
      </div>
      {filtered.length === 0 && <p className="empty">مفيش فرق مطابقة لبحثك.</p>}
      {filtered.map((t) => <TeamCard key={t.id} team={t} seats={seats} openTeam={openTeam} />)}
    </section>
  );
}


function Back({ title, subtitle, back, left }) {
  return (
    <div className="screen-head center-head">
      <div className="head-left">{left}</div>
      <div className="head-title"><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      <button className="circle-btn" onClick={back} aria-label="رجوع">→</button>
    </div>
  );
}


function TeamScreen({ team, seats, user, profile, allSeats, back, showToast, goWorkspace }) {
  const [busy, setBusy] = useState('');
  if (!team) return <section><Back title="الفريق" back={back} /><p className="empty">الفريق ده مش موجود أو اتحذف.</p></section>;
  const sorted = [...seats].sort((a, b) => a.seatNumber - b.seatNumber);
  const isLeader = team.leaderId === user.uid;
  const isMember = isLeader || (team.memberIds || []).includes(user.uid) || profile?.currentTeamId === team.id;
  const myPending = allSeats.filter((s) => s.applicantId === user.uid && s.status === 'PENDING');

  const apply = async (seat) => {
    if (profile?.currentTeamId) return showToast('أنت بالفعل عضو في فريق');
    if (myPending.length >= 3) return showToast('وصلت لحد 3 طلبات معلقة، استنى رد أو الغي طلب');
    setBusy(seat.id);
    try {
      await updateDoc(doc(db, 'seats', seat.id), {
        status: 'PENDING', applicantId: user.uid, expiresAt: Date.now() + 48 * 60 * 60 * 1000,
      });
      await notify(team.leaderId, 'طلب حجز جديد', `${profile?.name || 'طالب'} طلب مقعد ${seat.roleRequired} في ${team.projectName}`, 'NEW_REQUEST', team.id);
      showToast('اتبعت طلبك لقائد الفريق، الرد خلال 48 ساعة');
    } catch (_) { showToast('معرفناش نبعت الطلب، حاول تاني'); }
    setBusy('');
  };
  const cancel = async (seat) => {
    setBusy(seat.id);
    try {
      await updateDoc(doc(db, 'seats', seat.id), { status: 'AVAILABLE', applicantId: null, expiresAt: null });
      showToast('اتلغى طلبك والمقعد بقى متاح');
    } catch (_) { showToast('معرفناش نلغي الطلب'); }
    setBusy('');
  };

  const st = seatStats(team, seats);
  const counts = {
    AVAILABLE: sorted.filter((x) => x.status === 'AVAILABLE').length,
    PENDING: sorted.filter((x) => x.status === 'PENDING').length,
    BOOKED: sorted.filter((x) => x.status === 'BOOKED').length,
    LOCKED: sorted.filter((x) => x.status === 'LOCKED').length,
  };
  return (
    <section className="seatmap-screen">
      <div className="seatmap-head">
        <button className="head-back" onClick={back} aria-label="رجوع">←</button>
        <div><h2>Seat Map</h2><p>{team.projectName}</p></div>
      </div>
      <div className="leader-card">
        <div className="leader-info">
          <div className="crown-avatar">👑</div>
          <div><small>Team Leader</small><strong>قائد الفريق</strong></div>
        </div>
        <div className="leader-count"><strong>{st.total} / {st.booked}</strong><small>seats filled</small></div>
        <div className="leader-progress"><i style={{ width: `${st.total ? (st.booked / st.total) * 100 : 0}%` }} /></div>
      </div>
      <div className="seat-stats">
        {[['Available', counts.AVAILABLE, 'available'], ['Pending', counts.PENDING, 'pending'], ['Booked', counts.BOOKED, 'booked'], ['Locked', counts.LOCKED, 'locked']].map(([label, n, cls]) => (
          <div key={label} className="seat-stat"><strong>{n} <i className={`stat-dot ${cls}`} /></strong><span>{label}</span></div>
        ))}
      </div>
      <div className="front-bar">F R O N T</div>
      <div className="seat-grid">
        {sorted.map((seat) => {
          const mine = seat.applicantId === user.uid;
          const status = team.isLocked && seat.status !== 'BOOKED' ? 'LOCKED' : seat.status;
          const canBook = status === 'AVAILABLE' && !isMember && !team.isLocked;
          return (
            <button key={seat.id} type="button" disabled={!canBook && !(mine && status === 'PENDING')}
              className={`seat ${status.toLowerCase()}`}
              onClick={() => (canBook ? apply(seat) : mine && status === 'PENDING' ? cancel(seat) : null)}>
              <span className="seat-num">S{seat.seatNumber}</span>
              <span className="seat-badge">{status === 'BOOKED' ? '✓' : status === 'LOCKED' ? '🔒' : '+'}</span>
              <span className="seat-chair"><Chair size={86} /></span>
              <strong>{seat.roleRequired}</strong>
              <small>{busy === seat.id ? '…' : mine && status === 'PENDING' ? 'طلبك قيد المراجعة — دوس للإلغاء' : status === 'AVAILABLE' ? 'Tap to book' : status === 'BOOKED' ? 'Booked' : status === 'PENDING' ? 'Pending' : 'Locked'}</small>
            </button>
          );
        })}
      </div>
      {sorted.length === 0 && <p className="empty">لسه مفيش مقاعد متسجلة للفريق ده.</p>}
      <div className="card team-desc">
        <div className="row between"><span className="cat-chip">{team.category}</span>
          <span className="muted small">{team.isLocked ? 'الفريق مقفل ومعتمد' : team.isCompleted ? 'تم تنفيذه' : 'بيستقبل طلبات'}</span></div>
        <p>{team.description}</p>
        <p className="muted small">القائد: {team.leaderName}<br />الدكتور المشرف: {team.supervisorDoctor || '—'}<br />المعيد: {team.teachingAssistant || '—'}</p>
        <div className="row gap">
          {team.githubRepo && <a className="btn ghost small-btn" href={team.githubRepo} target="_blank" rel="noreferrer">GitHub</a>}
          {team.driveFolder && <a className="btn ghost small-btn" href={team.driveFolder} target="_blank" rel="noreferrer">Google Drive</a>}
          {isMember && <button className="btn primary small-btn" onClick={goWorkspace}>مساحة عمل الفريق</button>}
        </div>
      </div>
    </section>
  );
}

function CreateTeam({ user, profile, back, showToast, done }) {
  const [form, setForm] = useState({
    projectName: '', category: CATEGORIES[0], description: '', totalSeats: 6,
    supervisorDoctor: '', teachingAssistant: '', githubRepo: '', driveFolder: '',
  });
  const [roles, setRoles] = useState(['Backend', 'Frontend', 'UI/UX', 'Android', 'Testing']);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setSeatsCount = (n) => {
    const count = Math.max(2, Math.min(8, Number(n) || 2));
    setForm({ ...form, totalSeats: count });
    setRoles((prev) => {
      const next = [...prev];
      while (next.length < count - 1) next.push('Backend');
      return next.slice(0, count - 1);
    });
  };

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const teamRef = doc(collection(db, 'teams'));
      const batch = writeBatch(db);
      batch.set(teamRef, {
        teamId: teamRef.id, projectName: form.projectName.trim(), category: form.category,
        description: form.description.trim(), leaderId: user.uid, leaderName: profile?.name || user.email,
        totalSeats: form.totalSeats, isLocked: false, isCompleted: false,
        supervisorDoctor: form.supervisorDoctor, teachingAssistant: form.teachingAssistant,
        githubRepo: form.githubRepo, driveFolder: form.driveFolder,
        memberIds: [user.uid], createdAt: Date.now(),
      });
      const leaderSeat = doc(collection(db, 'seats'));
      batch.set(leaderSeat, {
        teamId: teamRef.id, seatNumber: 1, roleRequired: profile?.roleTag || 'قائد الفريق',
        status: 'BOOKED', applicantId: user.uid, expiresAt: null,
      });
      roles.forEach((role, i) => {
        const ref = doc(collection(db, 'seats'));
        batch.set(ref, {
          teamId: teamRef.id, seatNumber: i + 2, roleRequired: role,
          status: 'AVAILABLE', applicantId: null, expiresAt: null,
        });
      });
      batch.update(doc(db, 'users', user.uid), { currentTeamId: teamRef.id, isLeader: true });
      await batch.commit();
      showToast('اتعمل فريقك، الطلبة يقدروا يحجزوا المقاعد دلوقتي');
      done(teamRef.id);
    } catch (_) { showToast('معرفناش نعمل الفريق، راجع البيانات وحاول تاني'); }
    setBusy(false);
  };

  return (
    <section>
      <Back title="إنشاء فريق" back={back} />
      <form className="form card" onSubmit={submit}>
        <label>اسم المشروع<input required value={form.projectName} onChange={set('projectName')} placeholder="مثال: تطبيق حجز مقاعد الفرق" /></label>
        <label>المادة / التصنيف
          <select value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label>وصف المشروع<textarea required rows="3" value={form.description} onChange={set('description')} placeholder="المشروع بيعمل إيه وبتدور على مين؟" /></label>
        <label>عدد المقاعد (من 2 لـ 8)
          <input type="number" min="2" max="8" value={form.totalSeats} onChange={(e) => setSeatsCount(e.target.value)} />
        </label>
        <p className="muted small">المقعد الأول ليك كقائد. حدد تخصص كل مقعد فاضي:</p>
        {roles.map((role, i) => (
          <label key={i}>مقعد {i + 2}
            <select value={role} onChange={(e) => setRoles(roles.map((r, j) => (j === i ? e.target.value : r)))}>
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
        ))}
        <label>الدكتور المشرف<input value={form.supervisorDoctor} onChange={set('supervisorDoctor')} /></label>
        <label>المعيد<input value={form.teachingAssistant} onChange={set('teachingAssistant')} /></label>
        <label>رابط GitHub<input value={form.githubRepo} onChange={set('githubRepo')} placeholder="https://github.com/…" /></label>
        <label>رابط Google Drive<input value={form.driveFolder} onChange={set('driveFolder')} placeholder="https://drive.google.com/…" /></label>
        <button className="btn primary" disabled={busy}>{busy ? 'جاري الإنشاء…' : 'إنشاء الفريق'}</button>
      </form>
    </section>
  );
}

function Workspace({ team, seats, user, profile, allSeats, teams, showToast, explore, create }) {
  const [view, setView] = useState('overview');
  if (!team) {
    return (
      <section>
        <Back title="مساحة عمل الفريق" back={explore} />
        <div className="card center">
          <div className="auth-logo"><Chair size={54} filled={false} /></div>
          <p>لسه مش عضو في فريق. احجز مقعد في فريق موجود، أو اعمل فريقك.</p>
          <div className="row gap center-row">
            <button className="btn primary" onClick={explore}>استكشاف الفرق</button>
            <button className="btn ghost" onClick={create}>إنشاء فريق</button>
          </div>
        </div>
      </section>
    );
  }
  const isLeader = team.leaderId === user.uid;
  const pending = seats.filter((s) => s.status === 'PENDING');
  if (view === 'chat') return <TeamChat team={team} user={user} profile={profile} back={() => setView('overview')} />;
  if (view === 'calendar') return <TeamCalendar team={team} showToast={showToast} back={() => setView('overview')} />;
  if (view === 'review' && isLeader) {
    return (
      <section>
        <Back title="مراجعة الطلبات" subtitle={team.projectName} back={() => setView('overview')} />
        <ReviewApplications team={team} pending={pending} allSeats={allSeats} showToast={showToast} />
      </section>
    );
  }
  return (
    <section>
      <Back title="مساحة عمل الفريق" subtitle={team.projectName} back={explore}
        left={<>
          <button className="plain-icon red" onClick={() => signOut(auth)} aria-label="تسجيل الخروج"><Icon name="logout" size={23} /></button>
          <button className="plain-icon teal" onClick={() => setView('chat')} aria-label="الشات"><Icon name="chat" size={23} /></button>
        </>} />
      <TeamOverview team={team} seats={seats} isLeader={isLeader} showToast={showToast}
        pendingCount={pending.length}
        goCalendar={() => setView('calendar')} goChat={() => setView('chat')} goReview={() => setView('review')} />
    </section>
  );
}


function TeamOverview({ team, seats, isLeader, showToast, pendingCount, goCalendar, goChat, goReview }) {
  const sorted = [...seats].sort((a, b) => a.seatNumber - b.seatNumber);
  const booked = sorted.filter((s) => s.status === 'BOOKED');
  const total = team.totalSeats || sorted.length || 0;
  const pct = total ? Math.round((booked.length / total) * 100) : 0;
  const [members, setMembers] = useState({});
  useEffect(() => {
    booked.forEach(async (s) => {
      if (!s.applicantId || members[s.applicantId]) return;
      const snap = await getDoc(doc(db, 'users', s.applicantId));
      if (snap.exists()) setMembers((prev) => ({ ...prev, [s.applicantId]: snap.data() }));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booked.map((s) => s.id).join(',')]);
  const toggle = async (field) => {
    try {
      await updateDoc(doc(db, 'teams', team.id), { [field]: !team[field] });
      showToast(field === 'isLocked' ? (team.isLocked ? 'اتفتح الفريق' : 'اتقفل الفريق واعتمد') : 'اتحدثت حالة المشروع');
    } catch (_) { showToast('معرفناش نحدث الحالة'); }
  };
  return (
    <div>
      <div className="card readiness">
        <div className="readiness-top">
          <div>
            <h3><Icon name="people" size={20} /> جاهزية الفريق</h3>
            <p className="muted">{booked.length} من {total} مقاعد محجوزة رسميًا</p>
          </div>
          <div className="ring" style={{ background: `conic-gradient(var(--teal) ${pct * 3.6}deg, #d9e8e6 0deg)` }}>
            <span>{pct}%</span>
          </div>
        </div>
        <div className="leader-progress light"><i style={{ width: `${pct}%` }} /></div>
        <p className="supervisors"><Icon name="grad" size={18} /> إشراف: {team.supervisorDoctor || '—'}{team.teachingAssistant ? ` • ${team.teachingAssistant}` : ''}</p>
      </div>

      <div className="duo-row">
        <button className="duo-card" onClick={goCalendar}>
          <span className="duo-icon mint"><Icon name="calendar" size={26} /></span>
          <strong>تقويم التيم</strong><small>المواعيد والمناقشات</small><span className="duo-chev">‹</span>
        </button>
        <button className="duo-card peach-card" onClick={() => window.print()}>
          <span className="duo-icon peach"><Icon name="doc" size={26} /></span>
          <strong>كشف المعيد</strong><small>تصدير القائمة الرسمية</small><span className="duo-chev">‹</span>
        </button>
      </div>

      {isLeader && (
        <button className="btn primary wide-btn" onClick={goReview}>مراجعة طلبات الانضمام ({pendingCount})</button>
      )}

      <h3 className="section-title"><Icon name="link" size={19} /> روابط المشروع</h3>
      <div className="duo-row">
        <a className="duo-card link-card" href={team.githubRepo || '#'} target="_blank" rel="noreferrer">
          <span className="brand-circle github">🐙</span>
          <strong>GitHub Repo</strong><small>الكود المصدري</small><span className="duo-chev"><Icon name="external" size={16} /></span>
        </a>
        <a className="duo-card link-card" href={team.driveFolder || '#'} target="_blank" rel="noreferrer">
          <span className="brand-circle drive">▲</span>
          <strong>Google Drive</strong><small>الملفات والوثائق</small><span className="duo-chev"><Icon name="external" size={16} /></span>
        </a>
      </div>

      <h3 className="section-title"><Icon name="people" size={19} /> أعضاء الفريق ({booked.length})</h3>
      {booked.map((s) => {
        const m = members[s.applicantId] || {};
        const leader = s.applicantId === team.leaderId;
        return (
          <div key={s.id} className="card member-row">
            <span className="seat-circle">S{s.seatNumber}</span>
            <div className="member-text">
              <strong>{m.name || (leader ? team.leaderName : 'عضو الفريق')} {leader && <span className="leader-chip">القائد</span>}</strong>
              <small>{s.roleRequired}</small>
            </div>
            <span className="check-circle"><Icon name="check" size={17} /></span>
          </div>
        );
      })}

      {isLeader && (
        <div className="row gap top-gap">
          <button className="btn primary grow" onClick={() => toggle('isLocked')}>{team.isLocked ? 'فتح الفريق' : 'اعتماد وقفل الفريق'}</button>
          <button className="btn ghost grow" onClick={() => toggle('isCompleted')}>{team.isCompleted ? 'إلغاء تم تنفيذه' : 'تم تنفيذه'}</button>
        </div>
      )}
      <div className="print-sheet">
        <h1>كشف تسليم مشروع</h1>
        <p>المشروع: {team.projectName}</p>
        <p>التصنيف: {team.category}</p>
        <p>القائد: {team.leaderName}</p>
        <p>الدكتور المشرف: {team.supervisorDoctor}</p>
        <p>المعيد: {team.teachingAssistant}</p>
        <p>عدد المقاعد: {team.totalSeats}</p>
        {booked.map((s) => <p key={s.id}>مقعد {s.seatNumber} — {members[s.applicantId]?.name || ''} — {s.roleRequired}</p>)}
      </div>
    </div>
  );
}


function TeamChat({ team, user, profile, back }) {
  const q = useMemo(() => query(collection(db, 'teams', team.id, 'messages'), orderBy('timestampMs', 'asc')), [team.id]);
  const { items: messages } = useCollection(q, [team.id]);
  const [text, setText] = useState('');
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length]);
  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const value = text.trim(); setText('');
    await addDoc(collection(db, 'teams', team.id, 'messages'), {
      teamId: team.id, senderId: user.uid, senderName: profile?.name || user.email,
      senderAvatarEmoji: profile?.avatarEmoji || '👨‍💻', senderPhotoBase64: profile?.photoBase64 || '', senderPhotoURL: profile?.photoURL || user.photoURL || '', text: value,
      timeLabel: new Date().toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }),
      timestampMs: Date.now(), readBy: [user.uid], audioBase64: '', audioDurationSec: 0,
    });
  };
  return (
    <section className="chat-screen">
      <Back title="شات الفريق" subtitle={`${team.projectName} • ${(team.memberIds || []).length} أعضاء`} back={back} />
      <div className="messages">
        {messages.length === 0 && <p className="empty">لسه مفيش رسائل. ابدأ الكلام مع فريقك.</p>}
        {messages.map((m) => (
          <div key={m.id} className={`msg-wrap ${m.senderId === user.uid ? 'mine' : ''}`}>
            {m.senderId !== user.uid && <span className="msg-name">{m.senderName}</span>}
            <div className="msg-row">
              {m.senderId !== user.uid && <span className="msg-avatar"><Avatar person={m} name={m.senderName} /></span>}
              <div className={`bubble ${m.senderId === user.uid ? 'mine' : ''}`}>
                <p>{m.audioBase64 ? '🎙️ رسالة صوتية من التطبيق' : m.text}</p>
                <small>{m.senderId === user.uid ? `${(m.readBy || []).length > 1 ? '✓✓' : '✓'} ` : ''}{m.timeLabel}</small>
              </div>
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form className="chat-form" onSubmit={send}>
        <button type="submit" className="mic-btn" aria-label="إرسال"><Icon name={text.trim() ? 'send' : 'mic'} size={22} /></button>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب رسالتك للفريق..." />
      </form>
    </section>
  );
}


function TeamCalendar({ team, showToast, back }) {
  const q = useMemo(() => collection(db, 'teams', team.id, 'events'), [team.id]);
  const { items: events } = useCollection(q, [team.id]);
  const [form, setForm] = useState({ title: '', date: '', time: '', type: 'ميتنج' });
  const [showForm, setShowForm] = useState(false);
  const [day, setDay] = useState('الكل');
  const add = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'teams', team.id, 'events'), { teamId: team.id, ...form });
      setForm({ title: '', date: '', time: '', type: 'ميتنج' });
      setShowForm(false);
      showToast('اتضاف الموعد لتقويم الفريق');
    } catch (_) { showToast('معرفناش نضيف الموعد'); }
  };
  const sorted = [...events].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const shown = day === 'الكل' ? sorted : sorted.filter((ev) => ev.date === day);
  const days = [...new Set(sorted.map((ev) => ev.date).filter(Boolean))].slice(0, 4);
  const monthLabel = new Date().toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' });
  const fmtDate = (d) => {
    if (!d) return '';
    const date = new Date(`${d}T00:00:00`);
    return date.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
  };
  const fmtTime = (t) => {
    if (!t) return '';
    const [h, m] = t.split(':').map(Number);
    const suffix = h >= 12 ? 'م' : 'ص';
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${suffix}`;
  };
  return (
    <section>
      <Back title="تقويم التيم" back={back} />
      <p className="month-label">{monthLabel}</p>
      <div className="day-row">
        <button className={`day-chip ${day === 'الكل' ? 'active' : ''}`} onClick={() => setDay('الكل')}>
          <small>عرض</small><strong>الكل</strong>
        </button>
        {days.map((d) => {
          const date = new Date(`${d}T00:00:00`);
          return (
            <button key={d} className={`day-chip ${day === d ? 'active' : ''}`} onClick={() => setDay(d)}>
              <small>{date.toLocaleDateString('ar-EG', { weekday: 'long' })}</small>
              <strong>{date.getDate()}</strong>
              <i className="day-dot" />
            </button>
          );
        })}
      </div>
      <h3 className="section-title">المواعيد والمناقشات القادمة ({shown.length})</h3>
      {shown.length === 0 && <p className="empty">لسه مفيش مواعيد. ضيف أول ميتنج أو ديدلاين.</p>}
      {shown.map((ev) => (
        <div key={ev.id} className={`card event-card ${ev.type === 'تسليم ديدلاين' ? 'deadline' : ''}`}>
          <div className="row between">
            <strong>{ev.title}</strong>
            <span className={`type-chip ${ev.type === 'تسليم ديدلاين' ? 'peach' : 'mint'}`}>{ev.type === 'تسليم ديدلاين' ? 'تسليم' : ev.type}</span>
          </div>
          <p className="event-meta">
            <span><Icon name="calendar" size={16} /> {fmtDate(ev.date)}</span>
            <span><Icon name="clock" size={16} /> {fmtTime(ev.time)}</span>
          </p>
        </div>
      ))}
      {showForm ? (
        <form className="form card" onSubmit={add}>
          <label>عنوان الموعد<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="مناقشة المشروع" /></label>
          <div className="row gap">
            <label className="grow">التاريخ<input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
            <label className="grow">الوقت<input required type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></label>
          </div>
          <label>النوع
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {['ميتنج', 'مناقشة', 'تسليم ديدلاين'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <button className="btn primary">إضافة الموعد</button>
        </form>
      ) : (
        <button className="btn add-event-btn" onClick={() => setShowForm(true)}><Icon name="plus" size={19} /> إضافة موعد</button>
      )}
    </section>
  );
}


function ReviewApplications({ team, pending, allSeats, showToast }) {
  const [applicants, setApplicants] = useState({});
  useEffect(() => {
    pending.forEach(async (s) => {
      if (!s.applicantId || applicants[s.applicantId]) return;
      const snap = await getDoc(doc(db, 'users', s.applicantId));
      if (snap.exists()) setApplicants((prev) => ({ ...prev, [s.applicantId]: snap.data() }));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending.map((s) => s.id).join(',')]);

  const accept = async (seat) => {
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'seats', seat.id), { status: 'BOOKED', expiresAt: null });
      batch.update(doc(db, 'teams', team.id), { memberIds: arrayUnion(seat.applicantId) });
      batch.update(doc(db, 'users', seat.applicantId), { currentTeamId: team.id });
      allSeats.filter((s) => s.applicantId === seat.applicantId && s.status === 'PENDING' && s.id !== seat.id)
        .forEach((s) => batch.update(doc(db, 'seats', s.id), { status: 'AVAILABLE', applicantId: null, expiresAt: null }));
      await batch.commit();
      await notify(seat.applicantId, 'تم قبولك 🎉', `اتقبلت في مقعد ${seat.roleRequired} في فريق ${team.projectName}`, 'ACCEPTED', team.id);
      showToast('اتقبل الطالب وبقى عضو في الفريق');
    } catch (_) { showToast('معرفناش نقبل الطلب، حاول تاني'); }
  };
  const reject = async (seat) => {
    try {
      await updateDoc(doc(db, 'seats', seat.id), { status: 'AVAILABLE', applicantId: null, expiresAt: null });
      await notify(seat.applicantId, 'رد على طلبك', `طلبك لمقعد ${seat.roleRequired} في ${team.projectName} لم يتم قبوله`, 'REJECTED', team.id);
      showToast('اترفض الطلب والمقعد بقى متاح');
    } catch (_) { showToast('معرفناش نرفض الطلب'); }
  };

  if (pending.length === 0) return <p className="empty">مفيش طلبات مستنية مراجعة دلوقتي.</p>;
  return (
    <div>
      {pending.map((seat) => {
        const a = applicants[seat.applicantId] || {};
        return (
          <div key={seat.id} className="card">
            <div className="row between"><strong className="row gap avatar-name"><span className="inline-avatar"><Avatar person={a} /></span>{a.name || 'طالب'}</strong><span className="chip pending">مقعد {seat.seatNumber} — {seat.roleRequired}</span></div>
            <p className="muted small">التخصص: {a.roleTag || '—'}<br />الرقم الجامعي: {a.studentId || '—'}<br />البريد: {a.email || '—'}</p>
            <div className="row gap">
              {a.githubUrl && <a className="btn ghost small-btn" href={a.githubUrl} target="_blank" rel="noreferrer">GitHub</a>}
              {a.linkedinUrl && <a className="btn ghost small-btn" href={a.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn</a>}
            </div>
            <div className="row gap top-gap">
              <button className="btn primary grow" onClick={() => accept(seat)}>قبول</button>
              <button className="btn ghost grow" onClick={() => reject(seat)}>رفض</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MyApplications({ user, seats, teams, back, openTeam, showToast }) {
  const mine = seats.filter((s) => s.applicantId === user.uid);
  const cancel = async (seat) => {
    try {
      await updateDoc(doc(db, 'seats', seat.id), { status: 'AVAILABLE', applicantId: null, expiresAt: null });
      showToast('اتلغى الطلب');
    } catch (_) { showToast('معرفناش نلغي الطلب'); }
  };
  return (
    <section>
      <Back title="طلباتي" back={back} />
      {mine.length === 0 && <p className="empty">لسه مقدمتش على أي مقعد.</p>}
      {mine.map((s) => {
        const team = teams.find((t) => t.id === s.teamId);
        return (
          <div key={s.id} className="card">
            <div className="row between"><strong>{team?.projectName || 'فريق'}</strong>
              <span className={`chip ${s.status.toLowerCase()}`}>{SEAT_LABEL[s.status] || s.status}</span></div>
            <p className="muted small">مقعد {s.seatNumber} — {s.roleRequired}
              {s.status === 'PENDING' && s.expiresAt ? <><br />الطلب ينتهي: {new Date(s.expiresAt).toLocaleString('ar-EG')}</> : null}</p>
            <div className="row gap">
              <button className="btn ghost small-btn" onClick={() => openTeam(s.teamId)}>فتح الفريق</button>
              {s.status === 'PENDING' && <button className="btn ghost small-btn" onClick={() => cancel(s)}>إلغاء الطلب</button>}
            </div>
          </div>
        );
      })}
    </section>
  );
}

function Notifications({ user, back, openTeam }) {
  const q = useMemo(() => query(collection(db, 'users', user.uid, 'notifications'), orderBy('createdAt', 'desc')), [user.uid]);
  const { items } = useCollection(q, [user.uid]);
  const [filter, setFilter] = useState('الكل');
  const unread = items.filter((n) => !n.isRead);
  const markRead = async (n) => {
    if (!n.isRead) { try { await updateDoc(doc(db, 'users', user.uid, 'notifications', n.id), { isRead: true }); } catch (_) {} }
    if (n.teamId) openTeam(n.teamId);
  };
  const markAll = async () => {
    await Promise.all(unread.map((n) => updateDoc(doc(db, 'users', user.uid, 'notifications', n.id), { isRead: true }).catch(() => {})));
  };
  const deleteAll = async () => {
    await Promise.all(items.map((n) => deleteDoc(doc(db, 'users', user.uid, 'notifications', n.id)).catch(() => {})));
  };
  const catOf = (n) => (n.type === 'NEW_REQUEST' ? 'طلبات' : n.type === 'ACCEPTED' || n.type === 'REJECTED' ? 'النتائج' : 'التيم والمواعيد');
  const filters = ['الكل', 'طلبات', 'التيم والمواعيد', 'النتائج'];
  const shown = filter === 'الكل' ? items : items.filter((n) => catOf(n) === filter);
  const iconFor = (n) => (n.type === 'ACCEPTED' ? 'check' : n.type === 'NEW_REQUEST' ? 'hourglass' : 'bell');
  const chipFor = (n) => (n.type === 'ACCEPTED' ? 'تم القبول ✓' : n.type === 'NEW_REQUEST' ? 'طلب جديد' : n.type === 'REJECTED' ? 'النتيجة' : 'تنبيه');
  return (
    <section>
      <Back title="الإشعارات" subtitle="تابع أخبار طلباتك والتيم أول بأول" back={back}
        left={<button className="pill-btn" onClick={markAll}>مقروء ✓✓</button>} />
      <div className="card notif-summary">
        <span className="notif-bell"><Icon name="bell" size={24} /></span>
        <div className="grow"><strong>كل التنبيهات</strong><p className="muted small">عندك {unread.length} إشعارات جديدة</p></div>
        <span className="new-chip">{unread.length} جديد</span>
      </div>
      <div className="chips-row">
        {filters.map((f) => {
          const n = f === 'الكل' ? items.length : items.filter((x) => catOf(x) === f).length;
          return <button key={f} className={`chip-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f} ({n})</button>;
        })}
      </div>
      {unread.length > 0 && <h3 className="new-notifs-title">إشعارات جديدة ({unread.length})</h3>}
      {shown.length === 0 && <p className="empty">مفيش إشعارات لسه.</p>}
      {shown.map((n) => (
        <button key={n.id} className={`card notif ${n.isRead ? '' : 'unread'}`} onClick={() => markRead(n)}>
          <span className="notif-icon"><Icon name={iconFor(n)} size={22} /></span>
          <span className="notif-text">
            <span className="row between"><strong>{n.title}</strong><span className="type-chip mint">{chipFor(n)}</span></span>
            <span className="muted">{n.message}</span>
            <small className="muted"><Icon name="clock" size={13} /> {n.createdAt ? new Date(n.createdAt).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }) : ''}</small>
          </span>
          {!n.isRead && <i className="orange-dot" />}
        </button>
      ))}
      {items.length > 0 && (
        <button className="btn delete-all-btn" onClick={deleteAll}><Icon name="trash" size={18} /> امسح كل الإشعارات</button>
      )}
    </section>
  );
}


function Profile({ user, profile, showToast, applications, notifications, admin, dark, toggleDark }) {
  const [form, setForm] = useState(null);
  useEffect(() => { if (profile && !form) setForm({ ...profile }); }, [profile, form]);
  if (!profile || !form) return <p className="empty">جاري تحميل حسابك…</p>;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        name: form.name, studentId: form.studentId, roleTag: form.roleTag,
        githubUrl: form.githubUrl || '', linkedinUrl: form.linkedinUrl || '', major: form.major || '',
      });
      showToast('اتحفظ حسابك');
    } catch (_) { showToast('معرفناش نحفظ، حاول تاني'); }
  };
  const isAdmin = profile.isAdmin || user.email === 'youssefmohamedelbasouny@gmail.com';
  return (
    <section>
      <Back title="حسابي ومهاراتي" subtitle="ظبط تخصصك وروابطك عشان التيمات تلاقيك بسهولة" back={applications}
        left={<>
          <button className="circle-btn" onClick={toggleDark} aria-label="الوضع الليلي"><Icon name="gear" size={20} /></button>
          <button className="circle-btn" onClick={() => signOut(auth)} aria-label="تبديل الحساب"><Icon name="refresh" size={20} /></button>
        </>} />
      <form onSubmit={save}>
        <div className="card profile-card">
          <div className="profile-avatar"><Avatar person={profile} /><span className="edit-badge"><Icon name="edit" size={13} /></span></div>
          <div className="profile-main">
            {profile.currentTeamId && <span className="joined-chip">منضم لتيم ✓</span>}
            <strong className="profile-name">{profile.name} <Icon name="edit" size={16} /></strong>
            <small className="muted">{(profile.major || 'CS').split(' ')[0]} • {profile.studentId || '—'}</small>
            <span className="role-chip">{profile.roleTag} 🤖</span>
          </div>
        </div>

        {profile.currentTeamId && (
          <div className="card joined-card">
            <span className="shield-circle"><Icon name="shield" size={24} /></span>
            <div><strong>منضم لتيم رسميًا ✓</strong>
              <p className="muted small">مقعدك متسجل في ({profile.currentTeamId})</p></div>
          </div>
        )}

        <div className="card">
          <div className="row between">
            <h3 className="card-title"><Icon name="grad" size={20} /> تخصصك الأساسي</h3>
            <span className="pill-btn static"><Icon name="edit" size={15} /> تعديل</span>
          </div>
          <label className="role-select">
            <span className="code-circle"><Icon name="code" size={18} /></span>
            <select value={form.roleTag || 'Android'} onChange={set('roleTag')}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
          </label>
          <div className="profile-fields">
            <label>الاسم<input value={form.name || ''} onChange={set('name')} /></label>
            <label>الرقم الجامعي<input value={form.studentId || ''} onChange={set('studentId')} /></label>
            <label>القسم<input value={form.major || ''} onChange={set('major')} /></label>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title"><Icon name="link" size={20} /> روابط الشغل والتواصل</h3>
          <label className="link-row">
            <span className="brand-circle github">🐙</span>
            <span className="grow"><strong>رابط GitHub</strong><small>مستودع الكود الخاص بي</small>
              <input value={form.githubUrl || ''} onChange={set('githubUrl')} placeholder="https://github.com/…" /></span>
            <span className="external-box"><Icon name="external" size={17} /></span>
          </label>
          <label className="link-row">
            <span className="brand-circle linkedin">in</span>
            <span className="grow"><strong>رابط LinkedIn</strong><small>صفحتي على لينكدإن</small>
              <input value={form.linkedinUrl || ''} onChange={set('linkedinUrl')} placeholder="https://linkedin.com/in/…" /></span>
            <span className="external-box"><Icon name="external" size={17} /></span>
          </label>
        </div>

        <button className="btn save-btn"><Icon name="save" size={19} /> احفظ التعديلات</button>
      </form>
      <div className="row gap top-gap">
        <button className="btn ghost grow" onClick={applications}>طلباتي</button>
        <button className="btn ghost grow" onClick={notifications}>الإشعارات</button>
        {isAdmin && <button className="btn ghost grow" onClick={admin}>لوحة المشرف</button>}
      </div>
      <button className="btn danger" onClick={() => signOut(auth)}>تسجيل الخروج</button>
    </section>
  );
}


function Admin({ back, teams, showToast }) {
  const usersQ = useMemo(() => collection(db, 'users'), []);
  const { items: users } = useCollection(usersQ, []);
  const broadcastsQ = useMemo(() => query(collection(db, 'broadcasts'), orderBy('createdAt', 'desc')), []);
  const { items: broadcasts } = useCollection(broadcastsQ, []);
  const [tab, setTab] = useState('teams');
  const [form, setForm] = useState({ title: '', message: '' });
  const broadcast = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'broadcasts'), {
        ...form, senderEmail: auth.currentUser?.email || '', recipientCount: users.length,
        timeAgo: 'الآن', createdAt: Date.now(),
      });
      await Promise.all(users.map((u) => notify(u.id, form.title, form.message, 'ADMIN_BROADCAST')));
      setForm({ title: '', message: '' });
      showToast('اتبعت الإعلان لكل المستخدمين');
    } catch (_) { showToast('معرفناش نبعت الإعلان'); }
  };
  const toggleLock = async (t) => {
    try { await updateDoc(doc(db, 'teams', t.id), { isLocked: !t.isLocked }); showToast(t.isLocked ? 'اتفتح التيم' : 'اتقفل التيم'); }
    catch (_) { showToast('معرفناش نغير حالة التيم'); }
  };
  const deleteTeam = async (t) => {
    try { await deleteDoc(doc(db, 'teams', t.id)); showToast('اتحذف التيم'); }
    catch (_) { showToast('معرفناش نحذف التيم'); }
  };
  const deleteBroadcast = async (b) => {
    try { await deleteDoc(doc(db, 'broadcasts', b.id)); showToast('اتحذفت الرسالة'); }
    catch (_) { showToast('معرفناش نحذف الرسالة'); }
  };
  const locked = teams.filter((t) => t.isLocked).length;
  const banned = users.filter((u) => u.isBanned).length;
  return (
    <section>
      <Back title="لوحة تحكم المسؤول" subtitle={`Super Admin • ${auth.currentUser?.email || ''}`} back={back}
        left={<span className="plain-icon teal"><Icon name="refresh" size={22} /></span>} />
      <div className="card admin-stats">
        <span className="admin-stat-icon"><Icon name="people" size={24} /></span>
        <div><strong>إحصائيات المنصة الحية</strong>
          <p className="muted small">{users.length} مستخدم ({banned} محظور) • {teams.length} تيم ({locked} مقفول)</p></div>
      </div>
      <div className="admin-tabs">
        {[['users', `المستخدمون (${users.length})`], ['teams', `التيمات (${teams.length})`], ['broadcast', 'بث للكل (1)']].map(([key, label]) => (
          <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      {tab === 'teams' && teams.map((t) => (
        <div key={t.id} className="card admin-team">
          <div className="row between">
            <span className="team-people-circle"><Icon name="people" size={22} /></span>
            <div className="grow"><strong>{t.projectName}</strong>
              <p className="muted small">القائد: {t.leaderName} • {t.totalSeats} مقاعد</p></div>
            <span className="count-chip">{t.isLocked ? 'مقفول' : 'مفتوح'}</span>
          </div>
          <div className="row gap top-gap">
            <button className="btn outline-teal grow" onClick={() => toggleLock(t)}><Icon name="lock" size={17} /> {t.isLocked ? 'فتح التيم' : 'قفل التيم'}</button>
            <button className="btn outline-red grow" onClick={() => deleteTeam(t)}><Icon name="trash" size={17} /> حذف التيم</button>
          </div>
        </div>
      ))}

      {tab === 'users' && users.map((u) => (
        <div key={u.id} className="card row between">
          <span className="row gap avatar-name"><span className="inline-avatar"><Avatar person={u} /></span><span>{u.name}<br /><small className="muted">{u.email}</small></span></span>
          <span className="cat-chip">{u.isAdmin ? 'مشرف' : u.roleTag}</span>
        </div>
      ))}

      {tab === 'broadcast' && (<>
        <form className="card broadcast-card" onSubmit={broadcast}>
          <div className="row between">
            <span className="megaphone-circle"><Icon name="megaphone" size={24} /></span>
            <div className="grow"><strong>إرسال رسالة جماعية لكل المستخدمين</strong>
              <p className="muted small">توصل فورًا للتطبيقات المفتوحة وبالخلفية داخل شاشة الإشعارات، والموبايلات المقفولة عبر المزامنة الخلفية.</p></div>
          </div>
          <label className="float-field"><span>عنوان الإشعار</span>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Team seat" /></label>
          <label className="float-field"><span>نص الرسالة</span>
            <textarea required rows="3" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="😊 Welcome" /></label>
          <button className="btn primary wide-btn">إرسال للكل الآن <Icon name="send" size={18} /></button>
          <p className="muted small">تلميح: لو التطبيق مقفول تمامًا، تقدر تبعت إشعارًا لحظيًا بالثانية عبر FCM. أرسل حملة من Firebase Console إلى Topic: all_users.</p>
        </form>
        <div className="section-head">
          <h3>سجل الرسائل الجماعية السابقة ({broadcasts.length})</h3>
          {broadcasts.length > 0 && <button className="btn outline-red small-btn" onClick={() => broadcasts.forEach(deleteBroadcast)}><Icon name="trash" size={15} /> حذف الكل</button>}
        </div>
        {broadcasts.map((b) => (
          <div key={b.id} className="card broadcast-log">
            <div className="row between"><strong>👋 {b.title}</strong>
              <small className="muted">{b.createdAt ? new Date(b.createdAt).toLocaleString('ar-EG') : ''}</small></div>
            <p>{b.message}</p>
            <div className="row between">
              <small className="muted">وصل إلى {b.recipientCount ?? users.length} مستخدم</small>
              <button className="plain-icon red" onClick={() => deleteBroadcast(b)} aria-label="حذف"><Icon name="trash" size={18} /></button>
            </div>
          </div>
        ))}
      </>)}
    </section>
  );
}
