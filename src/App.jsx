import { useState, useEffect } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from "recharts";

// ─── Utility ────────────────────────────────────────────────────────────────
const genId = () => "PT" + Math.random().toString(36).substring(2, 8).toUpperCase();
const today = () => new Date().toISOString().split("T")[0];
const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const STORAGE_KEY = "snehapana_v2";

const load = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); } catch { return null; }
};
const save = (data) => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

// ─── Mock data ───────────────────────────────────────────────────────────────
const SEED_PATIENTS = [
  {
    id: "PT4A9X12", name: "Arjun Sharma", age: 42, sex: "Male", weight: 78, height: 172,
    diagnosis: "Chronic digestive disorder, Agnimandya", doctor: "Dr. Priya Nair",
    startDate: "2026-05-01", role: "patient",
    rows: [
      { day: 1, dose: 30,  time: "06:30", ganji: "Rice ganji 200ml", digestion: "9:00 AM",  hunger: "8:30 AM", lunch: "Rice + dal",      dinner: "Rice gruel" },
      { day: 2, dose: 60,  time: "06:30", ganji: "Rice ganji 200ml", digestion: "9:30 AM",  hunger: "8:00 AM", lunch: "Rice + dal",      dinner: "Rice gruel" },
      { day: 3, dose: 90,  time: "06:30", ganji: "Rice ganji 250ml", digestion: "10:00 AM", hunger: "8:30 AM", lunch: "Rice + mung dal", dinner: "Rice gruel" },
      { day: 4, dose: 120, time: "06:30", ganji: "Rice ganji 250ml", digestion: "10:30 AM", hunger: "9:00 AM", lunch: "Rice + mung dal", dinner: "Mung soup"  },
      { day: 5, dose: 150, time: "06:30", ganji: "Rice ganji 300ml", digestion: "11:00 AM", hunger: "9:30 AM", lunch: "Rice + mung dal", dinner: "Mung soup"  },
    ],
    doctorNotes: "Patient responding well. Continue current protocol.",
    customCols: []
  },
  {
    id: "PT7B3M88", name: "Sunita Reddy", age: 35, sex: "Female", weight: 62, height: 160,
    diagnosis: "Vata-Pitta imbalance, skin disorders", doctor: "Dr. Rajan Menon",
    startDate: "2026-05-05", role: "patient",
    rows: [
      { day: 1, dose: 25, time: "07:00", ganji: "Rice ganji 150ml", digestion: "9:00 AM",  hunger: "8:30 AM", lunch: "Rice + dal",  dinner: "Rice gruel" },
      { day: 2, dose: 50, time: "07:00", ganji: "Rice ganji 200ml", digestion: "9:30 AM",  hunger: "8:45 AM", lunch: "Rice + dal",  dinner: "Rice gruel" },
      { day: 3, dose: 75, time: "07:00", ganji: "Rice ganji 200ml", digestion: "10:00 AM", hunger: "9:00 AM", lunch: "Rice + mung", dinner: "Mung soup"  },
    ],
    doctorNotes: "",
    customCols: []
  }
];

// ─── Auth ────────────────────────────────────────────────────────────────────
const USERS = [
  { username: "patient1", password: "pass123", role: "patient", patientId: "PT4A9X12", name: "Arjun Sharma" },
  { username: "patient2", password: "pass123", role: "patient", patientId: "PT7B3M88", name: "Sunita Reddy" },
  { username: "dr.priya", password: "doc123", role: "doctor", name: "Dr. Priya Nair" },
  { username: "dr.rajan", password: "doc123", role: "doctor", name: "Dr. Rajan Menon" },
];

// ─── Palette ─────────────────────────────────────────────────────────────────
const C = {
  teal: "#0F6E56", teal2: "#1D9E75", tealLight: "#E1F5EE",
  amber: "#BA7517", amberLight: "#FAEEDA",
  red: "#A32D2D", redLight: "#FCEBEB",
  blue: "#185FA5", blueLight: "#E6F1FB",
  purple: "#534AB7", purpleLight: "#EEEDFE",
  gray: "#5F5E5A", grayLight: "#F1EFE8",
  text: "#1a1a18", textMuted: "#6b6a65",
  border: "rgba(0,0,0,0.1)", surface: "#fff", bg: "#f7f6f1",
};

// ─── Styles ──────────────────────────────────────────────────────────────────
const S = {
  app: { fontFamily: "'DM Sans', system-ui, sans-serif", background: C.bg, minHeight: "100vh", color: C.text },
  sidebar: { width: 220, background: "#1a2e28", color: "#e8f5f0", display: "flex", flexDirection: "column", minHeight: "100vh" },
  sidebarLogo: { padding: "24px 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)" },
  sidebarNav: { flex: 1, padding: "12px 10px" },
  sidebarItem: (active) => ({
    display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
    borderRadius: 8, marginBottom: 2, cursor: "pointer", fontSize: 14,
    background: active ? "rgba(255,255,255,0.12)" : "transparent",
    color: active ? "#fff" : "rgba(255,255,255,0.65)",
    fontWeight: active ? 500 : 400, transition: "all 0.15s",
  }),
  card: { background: C.surface, borderRadius: 12, border: `0.5px solid ${C.border}`, padding: "20px 24px", marginBottom: 16 },
  cardSm: { background: C.surface, borderRadius: 10, border: `0.5px solid ${C.border}`, padding: "14px 18px" },
  label: { fontSize: 12, color: C.textMuted, fontWeight: 500, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.04em" },
  val: { fontSize: 15, color: C.text, fontWeight: 500 },
  badge: (color, bg) => ({ background: bg, color, fontSize: 11, padding: "3px 9px", borderRadius: 20, fontWeight: 500 }),
  btn: (variant = "primary") => ({
    padding: "8px 18px", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 500,
    background: variant === "primary" ? C.teal : variant === "danger" ? C.red : variant === "ghost" ? "transparent" : C.surface,
    color: ["primary", "danger"].includes(variant) ? "#fff" : C.text,
    border: variant === "ghost" ? `0.5px solid ${C.border}` : "none",
    transition: "opacity 0.15s",
  }),
  input: { padding: "8px 12px", border: `0.5px solid ${C.border}`, borderRadius: 8, fontSize: 14, width: "100%", background: C.surface, color: C.text, outline: "none", boxSizing: "border-box" },
  th: { padding: "10px 12px", textAlign: "left", fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.04em", whiteSpace: "nowrap", background: C.grayLight, borderBottom: `0.5px solid ${C.border}` },
  td: { padding: "8px 12px", fontSize: 13, borderBottom: `0.5px solid ${C.border}`, color: C.text, verticalAlign: "middle" },
  tdEdit: { padding: "4px 8px", fontSize: 13, borderBottom: `0.5px solid ${C.border}`, color: C.text },
  metricCard: (color, bg) => ({ background: bg, borderRadius: 10, padding: "14px 18px", border: `0.5px solid ${C.border}` }),
  tag: { fontSize: 11, padding: "2px 8px", borderRadius: 20, background: C.tealLight, color: C.teal, fontWeight: 500 },
};


const MetricCard = ({ label, value, sub, color = C.teal, bg = C.tealLight }) => (
  <div style={S.metricCard(color, bg)}>
    <div style={{ fontSize: 11, color, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</div>
    <div style={{ fontSize: 26, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
    {sub && <div style={{ fontSize: 12, color, opacity: 0.7, marginTop: 4 }}>{sub}</div>}
  </div>
);

const Btn = ({ children, onClick, variant = "primary", style = {} }) => (
  <button onClick={onClick} style={{ ...S.btn(variant), ...style }}>{children}</button>
);

const InputCell = ({ value, onChange }) => {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  return (
    <input
      value={v}
      onChange={e => setV(e.target.value)}
      onBlur={() => onChange(v)}
      style={{ border: "none", background: "transparent", fontSize: 13, width: "100%", outline: "none", color: C.text, padding: 0 }}
    />
  );
};

// ─── LOGIN SCREEN ─────────────────────────────────────────────────────────────
const Login = ({ onLogin }) => {
  const [tab, setTab] = useState("login");
  const [role, setRole] = useState("patient");
  const [form, setForm] = useState({ username: "", password: "", name: "", confirmPass: "" });
  const [error, setError] = useState("");

  const handleLogin = () => {
    const user = USERS.find(u => u.username === form.username && u.password === form.password);
    if (!user) { setError("Invalid credentials. Try patient1/pass123 or dr.priya/doc123"); return; }
    onLogin(user);
  };

  const handleSignup = () => {
    if (!form.name || !form.username || !form.password) { setError("All fields required"); return; }
    if (form.password !== form.confirmPass) { setError("Passwords don't match"); return; }
    onLogin({ username: form.username, role, name: form.name, patientId: genId() });
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #1a2e28 0%, #0f1f1b 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: C.teal2, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M12 2a10 10 0 100 20 10 10 0 000-20z"/><path d="M12 6v6l4 2"/></svg>
          </div>
          <div style={{ color: "#fff", fontSize: 22, fontWeight: 700 }}>Snehapana Tracker</div>
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, marginTop: 4 }}>Ayurvedic Treatment Monitoring System</div>
        </div>

        <div style={{ background: "#fff", borderRadius: 16, padding: "28px 32px" }}>
          <div style={{ display: "flex", gap: 4, background: C.grayLight, borderRadius: 10, padding: 4, marginBottom: 24 }}>
            {["login", "signup"].map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: "8px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 500, background: tab === t ? "#fff" : "transparent", color: tab === t ? C.teal : C.textMuted, transition: "all 0.15s" }}>{t === "login" ? "Sign In" : "Sign Up"}</button>
            ))}
          </div>

          {tab === "signup" && (
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              {["patient", "doctor"].map(r => (
                <button key={r} onClick={() => setRole(r)} style={{ flex: 1, padding: "10px", borderRadius: 8, border: `2px solid ${role === r ? C.teal : C.border}`, background: role === r ? C.tealLight : C.surface, color: role === r ? C.teal : C.textMuted, cursor: "pointer", fontSize: 14, fontWeight: role === r ? 600 : 400, transition: "all 0.15s" }}>
                  {r === "patient" ? "🧘 Patient" : "👨‍⚕️ Doctor"}
                </button>
              ))}
            </div>
          )}

          {tab === "signup" && (
            <div style={{ marginBottom: 14 }}>
              <div style={S.label}>Full Name</div>
              <input style={S.input} placeholder="Your full name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
          )}

          <div style={{ marginBottom: 14 }}>
            <div style={S.label}>Username</div>
            <input style={S.input} placeholder={tab === "login" ? "patient1 or dr.priya" : "Choose a username"} value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
          </div>
          <div style={{ marginBottom: 14 }}>
            <div style={S.label}>Password</div>
            <input type="password" style={S.input} placeholder={tab === "login" ? "pass123 or doc123" : "Min 6 characters"} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
          </div>
          {tab === "signup" && (
            <div style={{ marginBottom: 14 }}>
              <div style={S.label}>Confirm Password</div>
              <input type="password" style={S.input} placeholder="Repeat password" value={form.confirmPass} onChange={e => setForm(f => ({ ...f, confirmPass: e.target.value }))} />
            </div>
          )}

          {error && <div style={{ color: C.red, fontSize: 13, marginBottom: 12, padding: "8px 12px", background: C.redLight, borderRadius: 8 }}>{error}</div>}

          <Btn onClick={tab === "login" ? handleLogin : handleSignup} style={{ width: "100%", padding: "12px" }}>
            {tab === "login" ? "Sign In" : "Create Account"}
          </Btn>

          {tab === "login" && (
            <div style={{ marginTop: 16, padding: "12px", background: C.blueLight, borderRadius: 8, fontSize: 12, color: C.blue }}>
              <strong>Demo:</strong> patient1/pass123 · patient2/pass123 · dr.priya/doc123 · dr.rajan/doc123
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── PATIENT HEADER CARD ──────────────────────────────────────────────────────
const PatientHeader = ({ patient, onEdit }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...patient });

  return (
    <div style={{ ...S.card, background: "linear-gradient(135deg, #1a2e28 0%, #0f3028 100%)", color: "#fff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>Patient Record</div>
          {editing
            ? <input style={{ ...S.input, background: "rgba(255,255,255,0.15)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)", fontSize: 20, fontWeight: 700, marginBottom: 4 }} value={form.name || ""} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Patient name" />
            : <div style={{ fontSize: 22, fontWeight: 700 }}>{patient.name}</div>}
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", marginTop: 2 }}>ID: {patient.id}</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {editing
            ? <>
              <Btn variant="ghost" onClick={() => { onEdit(form); setEditing(false); }} style={{ background: C.teal2, color: "#fff", border: "none" }}>Save</Btn>
              <Btn variant="ghost" onClick={() => setEditing(false)} style={{ color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.2)" }}>Cancel</Btn>
            </>
            : <Btn variant="ghost" onClick={() => { setForm({ ...patient }); setEditing(true); }} style={{ color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.2)", fontSize: 13 }}>Edit Details</Btn>}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 16 }}>
        {["age", "sex", "weight", "height"].map(k => (
          <div key={k}>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 4 }}>{k === "weight" ? "Weight (kg)" : k === "height" ? "Height (cm)" : k}</div>
            {editing
              ? <input style={{ ...S.input, background: "rgba(255,255,255,0.1)", color: "#fff", border: "1px solid rgba(255,255,255,0.2)" }} value={form[k] || ""} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))} />
              : <div style={{ fontSize: 16, fontWeight: 600, color: "#fff" }}>{patient[k] || "—"}{k === "weight" ? " kg" : k === "height" ? " cm" : k === "age" ? " yrs" : ""}</div>}
          </div>
        ))}
        {["diagnosis", "doctor", "startDate"].map(k => (
          <div key={k} style={{ gridColumn: k === "diagnosis" ? "span 2" : "span 1" }}>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 4 }}>{k === "startDate" ? "Start Date" : k}</div>
            {editing
              ? <input type={k === "startDate" ? "date" : "text"} style={{ ...S.input, background: "rgba(255,255,255,0.1)", color: "#fff", border: "1px solid rgba(255,255,255,0.2)" }} value={form[k] || ""} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))} />
              : <div style={{ fontSize: k === "diagnosis" ? 14 : 16, fontWeight: 500, color: "#fff" }}>{k === "startDate" ? fmtDate(patient[k]) : patient[k] || "—"}</div>}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── TRACKING TABLE ───────────────────────────────────────────────────────────
const BASE_COLS = [
  { key: "day",       label: "Day",            w: 60,  readOnly: true },
  { key: "dose",      label: "Dose (mL)",      w: 110 },
  { key: "time",      label: "Dose Timing",    w: 130 },
  { key: "ganji",     label: "Ganji",          w: 140 },
  { key: "digestion", label: "Digestion Time", w: 150 },
  { key: "hunger",    label: "Hunger Onset",   w: 140 },
  { key: "lunch",     label: "Lunch",          w: 160 },
  { key: "dinner",    label: "Dinner",         w: 160 },
];

const TrackingTable = ({ patient, onUpdate, readOnly = false }) => {
  const [rows, setRows] = useState(patient.rows || []);
  const [customCols, setCustomCols] = useState(patient.customCols || []);
  const [newColName, setNewColName] = useState("");
  const [showAddCol, setShowAddCol] = useState(false);

  const persist = (r, c) => { setRows(r); setCustomCols(c); onUpdate({ rows: r, customCols: c }); };

  const addRow = () => {
    const n = rows.length + 1;
    const nr = { day: n, dose: "", time: "06:30", ganji: "", digestion: "", hunger: "", lunch: "", dinner: "" };
    customCols.forEach(c => nr[c.key] = "");
    const nr2 = [...rows, nr];
    persist(nr2, customCols);
  };

  const delRow = (i) => { const r = rows.filter((_, j) => j !== i); persist(r, customCols); };

  const updateCell = (ri, key, val) => {
    const r = rows.map((row, i) => i === ri ? { ...row, [key]: val } : row);
    persist(r, customCols);
  };

  const addCol = () => {
    if (!newColName.trim()) return;
    const key = "custom_" + newColName.replace(/\s+/g, "_").toLowerCase();
    const c = [...customCols, { key, label: newColName }];
    const r = rows.map(row => ({ ...row, [key]: "" }));
    setNewColName(""); setShowAddCol(false);
    persist(r, c);
  };

  const delCol = (key) => {
    const c = customCols.filter(c => c.key !== key);
    const r = rows.map(row => { const n = { ...row }; delete n[key]; return n; });
    persist(r, c);
  };

  const allCols = [...BASE_COLS, ...customCols.map(c => ({ ...c, w: 120 }))];

  return (
    <div style={S.card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 16, fontWeight: 600 }}>Daily Treatment Log</div>
        {!readOnly && (
          <div style={{ display: "flex", gap: 8 }}>
            {showAddCol
              ? <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <input style={{ ...S.input, width: 160 }} placeholder="Column name" value={newColName} onChange={e => setNewColName(e.target.value)} onKeyDown={e => e.key === "Enter" && addCol()} />
                <Btn onClick={addCol}>Add</Btn>
                <Btn variant="ghost" onClick={() => setShowAddCol(false)}>Cancel</Btn>
              </div>
              : <Btn variant="ghost" onClick={() => setShowAddCol(true)} style={{ fontSize: 13 }}>+ Add Column</Btn>}
            <Btn onClick={addRow} style={{ fontSize: 13 }}>+ Add Day</Btn>
          </div>
        )}
      </div>

      <div style={{ overflowX: "auto", borderRadius: 8, border: `0.5px solid ${C.border}` }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 900 }}>
          <thead>
            <tr>
              {allCols.map(col => (
                <th key={col.key} style={{ ...S.th, width: col.w, minWidth: col.w }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    {col.label}
                    {!readOnly && col.key.startsWith("custom_") && (
                      <button onClick={() => delCol(col.key)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textMuted, fontSize: 12, padding: "0 2px", lineHeight: 1 }}>×</button>
                    )}
                  </div>
                </th>
              ))}
              {!readOnly && <th style={{ ...S.th, width: 40 }}></th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri} style={{ background: ri % 2 === 0 ? "#fff" : C.bg }}>
                {allCols.map(col => (
                  <td key={col.key} style={S.tdEdit}>
                    {readOnly || col.readOnly
                      ? <span style={{ fontSize: 13, color: col.key === "day" ? C.teal : C.text, fontWeight: col.key === "day" ? 700 : 400 }}>{col.key === "date" ? fmtDate(row[col.key]) : row[col.key]}</span>
                      : <InputCell value={row[col.key] || ""} onChange={val => updateCell(ri, col.key, val)} />}
                  </td>
                ))}
                {!readOnly && (
                  <td style={S.tdEdit}>
                    <button onClick={() => delRow(ri)} style={{ background: "none", border: "none", cursor: "pointer", color: C.red, fontSize: 16, padding: "0 4px" }}>×</button>
                  </td>
                )}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={allCols.length + 1} style={{ ...S.td, textAlign: "center", color: C.textMuted, padding: "32px" }}>No treatment days logged yet. Click "+ Add Day" to start.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── ANALYTICS ────────────────────────────────────────────────────────────────
const timeToMins = (t) => {
  if (!t) return null;
  const clean = t.toUpperCase().replace(/\s/g, "");
  const ampm = clean.includes("AM") || clean.includes("PM");
  if (ampm) {
    const isPM = clean.includes("PM");
    const digits = clean.replace("AM","").replace("PM","").replace(".",":");
    const [h, m = "0"] = digits.split(":");
    let hours = parseInt(h);
    if (isPM && hours !== 12) hours += 12;
    if (!isPM && hours === 12) hours = 0;
    return hours * 60 + parseInt(m);
  }
  const [h, m = "0"] = clean.split(":");
  return parseInt(h) * 60 + parseInt(m);
};

const fmtMins = (mins) => {
  if (mins === null || isNaN(mins)) return "—";
  const h = Math.floor(mins / 60) % 12 || 12;
  const m = mins % 60;
  const ap = mins < 720 ? "AM" : "PM";
  return `${h}:${String(m).padStart(2,"0")} ${ap}`;
};

const Analytics = ({ patient }) => {
  const rows = patient.rows || [];

  // Dose chart — parse "5ml", "7.5ML", "10" etc
  const doseData = rows.map(r => ({
    day: `Day ${r.day}`,
    dose: parseFloat((r.dose || "0").toString().replace(/[^\d.]/g, "")) || 0
  }));

  const maxDose = Math.max(...doseData.map(d => d.dose), 0);
  const totalDays = rows.length;
  const latestDose = doseData.length ? doseData[doseData.length - 1].dose : 0;

  // Hunger onset timing chart (convert times to minutes for plotting)
  const hungerData = rows.map(r => ({
    day: `D${r.day}`,
    hungerMins: timeToMins(r.hunger),
    digestionMins: timeToMins(r.digestion),
  })).filter(r => r.hungerMins !== null);

  // Dose timing chart
  const doseTiming = rows.map(r => ({
    day: `D${r.day}`,
    doseMins: timeToMins(r.time),
  })).filter(r => r.doseMins !== null);

  // Gap between dose time and hunger onset (minutes)
  const gapData = rows.map(r => {
    const d = timeToMins(r.time);
    const h = timeToMins(r.hunger);
    if (d === null || h === null) return null;
    return { day: `D${r.day}`, gap: Math.round(h - d) };
  }).filter(Boolean);

  const avgGap = gapData.length ? Math.round(gapData.reduce((s, r) => s + r.gap, 0) / gapData.length) : 0;

  return (
    <div>
      {/* Metric cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 20 }}>
        <MetricCard label="Total Days" value={totalDays} sub="logged so far" color={C.teal} bg={C.tealLight} />
        <MetricCard label="Max Dose" value={maxDose ? `${maxDose} mL` : "—"} sub="highest administered" color={C.blue} bg={C.blueLight} />
        <MetricCard label="Latest Dose" value={latestDose ? `${latestDose} mL` : "—"} sub="most recent day" color={C.amber} bg={C.amberLight} />
        <MetricCard label="Avg Hunger Gap" value={avgGap ? `${avgGap} min` : "—"} sub="dose to hunger onset" color={C.purple} bg={C.purpleLight} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

        {/* Dose progression */}
        <div style={S.card}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Dose Progression (mL)</div>
          <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 12 }}>How dose increases each day</div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={doseData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="doseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.teal2} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={C.teal2} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} unit=" mL" />
              <Tooltip contentStyle={{ fontSize: 12 }} formatter={v => [`${v} mL`, "Dose"]} />
              <Area type="monotone" dataKey="dose" stroke={C.teal} fill="url(#doseGrad)" strokeWidth={2} dot={{ r: 4, fill: C.teal }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Hunger onset gap */}
        <div style={S.card}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Dose → Hunger Gap (minutes)</div>
          <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 12 }}>Time between dose and hunger onset each day</div>
          {gapData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={gapData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit=" min" />
                <Tooltip contentStyle={{ fontSize: 12 }} formatter={v => [`${v} min`, "Gap"]} />
                <Bar dataKey="gap" fill={C.amber} radius={[4, 4, 0, 0]} name="Minutes" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center", color: C.textMuted, fontSize: 13 }}>
              Enter Dose Timing + Hunger Onset times to see gap chart
            </div>
          )}
        </div>

        {/* Digestion time trend */}
        {hungerData.length > 0 && (
          <div style={S.card}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Digestion & Hunger Timeline</div>
            <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 12 }}>Time of day (in minutes from midnight)</div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={hungerData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={fmtMins} domain={["auto","auto"]} width={60} />
                <Tooltip contentStyle={{ fontSize: 12 }} formatter={(v) => [fmtMins(v)]} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="digestionMins" stroke={C.teal} strokeWidth={2} dot={{ r: 3 }} name="Digestion time" />
                <Line type="monotone" dataKey="hungerMins" stroke={C.amber} strokeWidth={2} dot={{ r: 3 }} name="Hunger onset" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Ganji summary */}
        {rows.some(r => r.ganji) && (
          <div style={S.card}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Ganji Given Per Day</div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={S.th}>Day</th>
                  <th style={S.th}>Ganji</th>
                  <th style={S.th}>Lunch</th>
                  <th style={S.th}>Dinner</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : C.bg }}>
                    <td style={{ ...S.td, fontWeight: 700, color: C.teal }}>Day {r.day}</td>
                    <td style={S.td}>{r.ganji || "—"}</td>
                    <td style={S.td}>{r.lunch || "—"}</td>
                    <td style={S.td}>{r.dinner || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
};

// ─── PATIENT VIEW ─────────────────────────────────────────────────────────────
const PatientView = ({ user, patients, onUpdate }) => {
  const [tab, setTab] = useState("log");
  const patient = patients.find(p => p.id === user.patientId) || patients[0];

  if (!patient) return <div style={{ padding: 40, color: C.textMuted }}>No patient record found.</div>;

  const tabs = [
    { key: "log", label: "Treatment Log" },
    { key: "analytics", label: "Analytics" },
    { key: "reports", label: "Reports" },
  ];

  return (
    <div style={{ padding: "24px 28px", maxWidth: 1200 }}>
      <PatientHeader patient={patient} onEdit={updates => onUpdate(patient.id, { ...patient, ...updates })} />

      {patient.doctorNotes && (
        <div style={{ ...S.cardSm, background: C.tealLight, border: `0.5px solid ${C.teal}`, marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: C.teal, fontWeight: 600, marginBottom: 4 }}>Doctor's Recommendation</div>
          <div style={{ fontSize: 14, color: C.text }}>{patient.doctorNotes}</div>
        </div>
      )}

      <div style={{ display: "flex", gap: 4, marginBottom: 20, background: C.grayLight, borderRadius: 10, padding: 4, width: "fit-content" }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{ padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 500, background: tab === t.key ? "#fff" : "transparent", color: tab === t.key ? C.teal : C.textMuted, transition: "all 0.15s" }}>{t.label}</button>
        ))}
      </div>

      {tab === "log" && <TrackingTable patient={patient} onUpdate={u => onUpdate(patient.id, { ...patient, ...u })} />}
      {tab === "analytics" && <Analytics patient={patient} />}
      {tab === "reports" && <ReportExport patient={patient} />}
    </div>
  );
};

// ─── REPORT EXPORT ────────────────────────────────────────────────────────────
const ReportExport = ({ patient }) => {
  const exportCSV = () => {
    const rows = patient.rows || [];
    if (!rows.length) { alert("No data to export."); return; }
    const cols = Object.keys(rows[0]);
    const header = cols.join(",");
    const body = rows.map(r => cols.map(c => `"${r[c] || ""}"`).join(",")).join("\n");
    const blob = new Blob([header + "\n" + body], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `${patient.name}_treatment_${today()}.csv`; a.click();
  };

  const printReport = () => window.print();

  return (
    <div style={S.card}>
      <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Export & Reports</div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Btn onClick={exportCSV} variant="ghost" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
          Export CSV
        </Btn>
        <Btn onClick={printReport} variant="ghost" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
          Print Report
        </Btn>
      </div>
      <div style={{ marginTop: 20, padding: "16px 20px", background: C.grayLight, borderRadius: 10 }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Treatment Summary</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 24px", fontSize: 14 }}>
          <div><span style={{ color: C.textMuted }}>Patient:</span> {patient.name}</div>
          <div><span style={{ color: C.textMuted }}>ID:</span> {patient.id}</div>
          <div><span style={{ color: C.textMuted }}>Diagnosis:</span> {patient.diagnosis}</div>
          <div><span style={{ color: C.textMuted }}>Doctor:</span> {patient.doctor}</div>
          <div><span style={{ color: C.textMuted }}>Start:</span> {fmtDate(patient.startDate)}</div>
          <div><span style={{ color: C.textMuted }}>Days:</span> {(patient.rows || []).length}</div>
        </div>
      </div>
    </div>
  );
};

// ─── DOCTOR DASHBOARD ─────────────────────────────────────────────────────────
const DoctorDashboard = ({ user, patients, onUpdate }) => {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState("overview");
  const [noteText, setNoteText] = useState("");

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.id.toLowerCase().includes(search.toLowerCase())
  );

  const saveNote = (pid) => {
    const p = patients.find(p => p.id === pid);
    onUpdate(pid, { ...p, doctorNotes: noteText });
    alert("Recommendation saved!");
  };

  if (selected) {
    const p = patients.find(pt => pt.id === selected);
    return (
      <div style={{ padding: "24px 28px", maxWidth: 1200 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", cursor: "pointer", color: C.teal, fontSize: 14, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
            ← Back to Patients
          </button>
        </div>
        <PatientHeader patient={p} onEdit={() => {}} />
        <div style={{ display: "flex", gap: 4, marginBottom: 20, background: C.grayLight, borderRadius: 10, padding: 4, width: "fit-content" }}>
          {[{ key: "log", label: "Treatment Log" }, { key: "analytics", label: "Analytics" }, { key: "notes", label: "Doctor Notes" }].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{ padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 500, background: tab === t.key ? "#fff" : "transparent", color: tab === t.key ? C.teal : C.textMuted, transition: "all 0.15s" }}>{t.label}</button>
          ))}
        </div>
        {tab === "log" && <TrackingTable patient={p} onUpdate={() => {}} readOnly={true} />}
        {tab === "analytics" && <Analytics patient={p} />}
        {tab === "notes" && (
          <div style={S.card}>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Doctor Recommendations</div>
            <div style={{ marginBottom: 8 }}>
              <div style={S.label}>Current Notes</div>
              <div style={{ padding: "12px", background: C.grayLight, borderRadius: 8, fontSize: 14, minHeight: 48, marginBottom: 12 }}>{p.doctorNotes || "No notes yet."}</div>
            </div>
            <textarea
              style={{ ...S.input, minHeight: 100, resize: "vertical" }}
              placeholder="Enter your recommendations, observations, or treatment adjustments..."
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
            />
            <div style={{ marginTop: 12 }}>
              <Btn onClick={() => saveNote(p.id)}>Save Recommendation</Btn>
            </div>
          </div>
        )}
      </div>
    );
  }

  const totalDays = patients.reduce((s, p) => s + (p.rows || []).length, 0);
  const activeToday = patients.filter(p => {
    const rows = p.rows || [];
    return rows.length && rows[rows.length - 1].date === today();
  }).length;

  return (
    <div style={{ padding: "24px 28px", maxWidth: 1200 }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 22, fontWeight: 700 }}>Doctor Dashboard</div>
        <div style={{ fontSize: 14, color: C.textMuted, marginTop: 4 }}>Welcome, {user.name}</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: 24 }}>
        <MetricCard label="Total Patients" value={patients.length} color={C.teal} bg={C.tealLight} />
        <MetricCard label="Total Log Days" value={totalDays} color={C.blue} bg={C.blueLight} />
        <MetricCard label="Active Today" value={activeToday} color={C.amber} bg={C.amberLight} />
        <MetricCard label="Avg Days/Patient" value={patients.length ? Math.round(totalDays / patients.length) : 0} color={C.purple} bg={C.purpleLight} />
      </div>

      <div style={S.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>Patient Records</div>
          <input
            style={{ ...S.input, width: 220 }}
            placeholder="Search by name or ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Patient", "ID", "Age/Sex", "Diagnosis", "Doctor", "Days Logged", "Last Updated", ""].map(h => (
                <th key={h} style={S.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((p, i) => {
              const rows = p.rows || [];
              const last = rows.length ? rows[rows.length - 1] : null;
              return (
                <tr key={p.id} style={{ background: i % 2 === 0 ? "#fff" : C.bg, cursor: "pointer" }} onClick={() => { setSelected(p.id); setNoteText(p.doctorNotes || ""); setTab("overview"); }}>
                  <td style={S.td}><span style={{ fontWeight: 600, color: C.teal }}>{p.name}</span></td>
                  <td style={S.td}><span style={{ ...S.badge(C.blue, C.blueLight) }}>{p.id}</span></td>
                  <td style={S.td}>{p.age} / {p.sex}</td>
                  <td style={S.td}><span style={{ fontSize: 13 }}>{p.diagnosis?.substring(0, 35)}{p.diagnosis?.length > 35 ? "…" : ""}</span></td>
                  <td style={S.td}>{p.doctor}</td>
                  <td style={S.td}><span style={{ ...S.badge(C.teal, C.tealLight) }}>{rows.length} days</span></td>
                  <td style={S.td}>{last ? fmtDate(last.date) : "—"}</td>
                  <td style={S.td}>
                    <button onClick={e => { e.stopPropagation(); setSelected(p.id); setNoteText(p.doctorNotes || ""); setTab("overview"); }} style={{ ...S.btn("ghost"), padding: "6px 14px", fontSize: 13 }}>View →</button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={8} style={{ ...S.td, textAlign: "center", color: C.textMuted, padding: 32 }}>No patients found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
const Notifications = ({ patient }) => {
  const rows = patient?.rows || [];
  const last = rows.length ? rows[rows.length - 1] : null;
  const todayStr = today();
  const upToDate = last?.date === todayStr;

  const notifs = [
    { type: "reminder", text: upToDate ? "Today's treatment entry complete ✓" : "Reminder: Log today's treatment data", color: upToDate ? C.teal : C.amber, bg: upToDate ? C.tealLight : C.amberLight },
    { type: "info", text: `Treatment Day ${rows.length + (upToDate ? 0 : 1)} — keep tracking your progress`, color: C.blue, bg: C.blueLight },
    ...(patient?.doctorNotes ? [{ type: "doctor", text: `New doctor recommendation: "${patient.doctorNotes.substring(0, 60)}…"`, color: C.purple, bg: C.purpleLight }] : []),
  ];

  return (
    <div style={{ padding: "24px 28px", maxWidth: 700 }}>
      <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>Notifications</div>
      {notifs.map((n, i) => (
        <div key={i} style={{ ...S.cardSm, background: n.bg, border: `0.5px solid ${n.color}`, marginBottom: 10 }}>
          <div style={{ fontSize: 14, color: n.color, fontWeight: 500 }}>{n.text}</div>
        </div>
      ))}
    </div>
  );
};

// ─── GUIDELINES ──────────────────────────────────────────────────────────────
const Guidelines = () => {
  const sections = [
    {
      title: "Requirements",
      color: C.teal, bg: C.tealLight,
      icon: "📋",
      items: [
        "Measuring jar (Ounce glass)",
        "Flask to preserve hot medicated water",
      ]
    },
    {
      title: "Procedure",
      color: C.blue, bg: C.blueLight,
      icon: "📖",
      items: [
        "After brushing the teeth and after emptying the bowel and bladder (morning), in empty stomach prescribed quantity of medicated ghee has to be taken. It should be melted and made warm by keeping the ghee in hot water bath (indirect heat).",
        "Always take ghee before 7am.",
        "Hot medicated ghee has to be prepared and kept ready in thermos flask to drink.",
        "10–15 ml of very hot water is to be taken immediately after ghee intake. Every 30 minutes once, 10–15 ml of very hot medicated water has to be taken to induce proper digestion of medicated ghee.",
        "Hot medicated water should be taken till the taste and smell of ghee disappears or belching and the onset of very good appetite appears.",
        "After the onset of very good appetite, take small quantity of rice (ganji) with salt.",
      ]
    },
    {
      title: "Precautions — Before Taking Ghee",
      color: C.amber, bg: C.amberLight,
      icon: "⚠️",
      items: [
        "Don't drink water before taking ghee.",
        "Don't take more than the prescribed quantity of water before the digestion of medicated ghee. It may hamper the digestion of ghee.",
        "Once ghee gets digested properly, take sufficient quantity of warm water whenever there is need.",
        "Next food can be taken at the onset of very good hunger (rice ganji).",
        "Next food can be taken along with a curry (no oil, tamarind or any sour, sweet substances). If needed grated coconut can be added and cooked well to increase digestive capacity.",
        "In between, if there is appetite, can take cooked rice, lean, chapati, rice dosa, wheat dosa with one curry could be taken.",
        "Don't take food when there is no hunger.",
        "Quantity of food should be as per the appetite.",
        "Avoid taking any food or drink, cold. Keep till the ghee gets digested.",
        "Slow walking should be practised every 10–15 minutes once.",
      ]
    },
    {
      title: "Precautions — During Treatment",
      color: C.purple, bg: C.purpleLight,
      icon: "🛡️",
      items: [
        "Avoid exposure to excess breeze, cold environment, sun, rain and strenuous activities, sexual intercourse during the period of Snehapana, as the body will be very weak during this stage.",
        "Person can take bath in the morning before snehapana or night before taking food.",
        "Don't apply any pain balms, liniment or oil externally to the body or head.",
        "Avoid all other foods like dairy products (milk, curd, butter milk, ghee, paneer, and cheese), juices, sour substances, sweet, oily food, non-vegetarian, bakery food (biscuits, samosa, rusk, bread etc), fruits, dry fruits and nuts.",
        "After Snehapana, diet (pathya) has to be followed for few more days and gradually normal diet can be started.",
      ]
    },
  ];

  return (
    <div style={{ padding: "24px 28px", maxWidth: 860 }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Rules & Regulations during Snehapana</div>
        <div style={{ fontSize: 14, color: C.textMuted }}>Follow these guidelines carefully throughout your treatment period for best results.</div>
      </div>

      {sections.map((sec, si) => (
        <div key={si} style={{ ...S.card, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, paddingBottom: 12, borderBottom: `1px solid ${C.border}` }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: sec.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{sec.icon}</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: sec.color }}>{sec.title}</div>
          </div>
          <ul style={{ margin: 0, padding: "0 0 0 18px" }}>
            {sec.items.map((item, ii) => (
              <li key={ii} style={{ fontSize: 14, color: C.text, lineHeight: 1.75, marginBottom: 6, paddingLeft: 4 }}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div style={{ ...S.cardSm, background: C.redLight, border: `1px solid ${C.red}`, marginTop: 8 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: C.red, marginBottom: 6 }}>⚠️ Important Reminder</div>
        <div style={{ fontSize: 13, color: C.text, lineHeight: 1.7 }}>
          These guidelines must be strictly followed during the entire Snehapana period. Any deviation may affect the treatment outcome. Always consult your doctor if you experience unusual symptoms.
        </div>
      </div>
    </div>
  );
};

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const NAV_PATIENT = [
  { key: "log", label: "My Treatment", icon: "📋" },
  { key: "analytics", label: "Analytics", icon: "📊" },
  { key: "guidelines", label: "Guidelines", icon: "📜" },
  { key: "notifications", label: "Notifications", icon: "🔔" },
  { key: "reports", label: "Reports", icon: "📄" },
];
const NAV_DOCTOR = [
  { key: "dashboard", label: "Dashboard", icon: "🏥" },
  { key: "analytics_all", label: "Overview Analytics", icon: "📊" },
  { key: "guidelines", label: "Guidelines", icon: "📜" },
];

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [nav, setNav] = useState("log");
  const [patients, setPatients] = useState(() => {
    const stored = load();
    return stored?.patients || SEED_PATIENTS;
  });

  useEffect(() => {
    save({ patients });
  }, [patients]);

  const updatePatient = (id, updated) => {
    setPatients(ps => ps.map(p => p.id === id ? updated : p));
  };

  if (!user) return <Login onLogin={u => { setUser(u); setNav(u.role === "doctor" ? "dashboard" : "log"); }} />;

  const isDoctor = user.role === "doctor";
  const navItems = isDoctor ? NAV_DOCTOR : NAV_PATIENT;
  const myPatient = patients.find(p => p.id === user.patientId);

  const renderContent = () => {
    if (isDoctor) {
      if (nav === "dashboard") return <DoctorDashboard user={user} patients={patients} onUpdate={updatePatient} />;
      if (nav === "guidelines") return <Guidelines />;
      if (nav === "analytics_all") {
        const allRows = patients.flatMap(p => p.rows || []);
        const doseByDay = allRows.reduce((acc, r) => {
          acc[`Day ${r.day}`] = (acc[`Day ${r.day}`] || 0) + Number(r.dose || 0);
          return acc;
        }, {});
        const chartData = Object.entries(doseByDay).map(([k, v]) => ({ day: k, totalDose: v }));
        return (
          <div style={{ padding: "24px 28px", maxWidth: 900 }}>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>All Patients Overview</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
              <MetricCard label="Patients" value={patients.length} color={C.teal} bg={C.tealLight} />
              <MetricCard label="Total Log Entries" value={allRows.length} color={C.blue} bg={C.blueLight} />
              <MetricCard label="Avg Dose (mL)" value={allRows.length ? Math.round(allRows.reduce((s, r) => s + Number(r.dose || 0), 0) / allRows.length) : 0} color={C.amber} bg={C.amberLight} />
            </div>
            <div style={S.card}>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Cumulative Dose by Day Number</div>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                  <Bar dataKey="totalDose" fill={C.teal2} radius={[4, 4, 0, 0]} name="Total Dose (mL)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      }
    } else {
      if (!myPatient) {
        return (
          <div style={{ padding: 40 }}>
            <div style={{ ...S.card, maxWidth: 500 }}>
              <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>Set Up Your Patient Record</div>
              <div style={{ color: C.textMuted, fontSize: 14, marginBottom: 20 }}>Your patient profile needs to be created. Please contact your doctor or administrator.</div>
              <div style={{ fontSize: 13, color: C.textMuted }}>Your Patient ID: <strong>{user.patientId}</strong></div>
            </div>
          </div>
        );
      }
      if (nav === "log") return <PatientView user={user} patients={patients} onUpdate={updatePatient} />;
      if (nav === "analytics") return <div style={{ padding: "24px 28px", maxWidth: 1000 }}><Analytics patient={myPatient} /></div>;
      if (nav === "guidelines") return <Guidelines />;
      if (nav === "notifications") return <Notifications patient={myPatient} />;
      if (nav === "reports") return <div style={{ padding: "24px 28px", maxWidth: 800 }}><ReportExport patient={myPatient} /></div>;
    }
    return null;
  };

  return (
    <div style={{ ...S.app, display: "flex" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet" />
      <div style={S.sidebar}>
        <div style={S.sidebarLogo}>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>Snehapana</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginTop: 2 }}>Treatment Tracker</div>
          <div style={{ marginTop: 12, padding: "8px 10px", background: "rgba(255,255,255,0.08)", borderRadius: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#fff" }}>{user.name}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", marginTop: 2 }}>{isDoctor ? "Physician" : "Patient"} {user.patientId ? `· ${user.patientId}` : ""}</div>
          </div>
        </div>
        <nav style={S.sidebarNav}>
          {navItems.map(item => (
            <div key={item.key} style={S.sidebarItem(nav === item.key)} onClick={() => setNav(item.key)}>
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>
        <div style={{ padding: "12px 10px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={S.sidebarItem(false)} onClick={() => setUser(null)}>
            <span style={{ fontSize: 16 }}>⬅</span>
            <span style={{ fontSize: 13 }}>Sign Out</span>
          </div>
        </div>
      </div>

      <main style={{ flex: 1, overflowY: "auto" }}>
        {renderContent()}
      </main>
    </div>
  );
}