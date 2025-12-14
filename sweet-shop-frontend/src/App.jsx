import { useState, useEffect } from "react";

const API = "http://localhost:5000/api";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("role"));
  const [mode, setMode] = useState("login");

  return (
    <div className="app-container">
      <div className="card">
        <h1 className="title">🍬 Sweet Shop</h1>

        {!token ? (
          mode === "login" ? (
            <Login setToken={setToken} setRole={setRole} />
          ) : (
            <Register setMode={setMode} />
          )
        ) : (
          <Dashboard token={token} role={role} setToken={setToken} />
        )}

        {!token && (
          <p className="switch" onClick={() => setMode(mode === "login" ? "register" : "login")}>
            {mode === "login" ? "New user? Register" : "Already have an account? Login"}
          </p>
        )}
      </div>
    </div>
  );
}

function Login({ setToken, setRole }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    const res = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.role);
    setToken(data.token);
    setRole(data.role);
  };

  return (
    <>
      <input className="input" placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
      <input className="input" type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />
      <button className="button" onClick={login}>Login</button>
    </>
  );
}

function Register({ setMode }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const register = async () => {
    await fetch(`${API}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    setMode("login");
  };

  return (
    <>
      <input className="input" placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
      <input className="input" type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />
      <button className="button" onClick={register}>Register</button>
    </>
  );
}

function Dashboard({ token, role, setToken }) {
  const [sweets, setSweets] = useState([]);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetch(`${API}/sweets`, { headers })
      .then(res => res.json())
      .then(setSweets);
  }, []);

  const purchase = async (id) => {
    await fetch(`${API}/sweets/${id}/purchase`, { method: "POST", headers });
    window.location.reload();
  };

  return (
    <>
      <button className="logout" onClick={() => { localStorage.clear(); setToken(null); }}>Logout</button>
      {sweets.map(s => (
        <div key={s.id} className="sweet">
          <div>
            <strong>{s.name}</strong>
            <div className="muted">₹{s.price} | Stock: {s.quantity}</div>
          </div>
          <button className="button" disabled={s.quantity === 0} onClick={() => purchase(s.id)}>Buy</button>
        </div>
      ))}
    </>
  );
}
