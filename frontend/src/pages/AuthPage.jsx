import { useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../services/api.js";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const location = useLocation();
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const initialRole = new URLSearchParams(location.search).get("role") === "brand" ? "brand" : "creator";
  const [form, setForm] = useState({ name: "", email: "", password: "", role: initialRole, companyName: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (isRegister) await register(form);
      else await login({ email: form.email, password: form.password });
      navigate("/dashboard");
    } catch (err) { setError(errorMessage(err)); }
    finally { setSaving(false); }
  };

  return <main className="auth-page"><div className="auth-decoration auth-decoration-one" /><div className="auth-decoration auth-decoration-two" /><section className="auth-card">
    <Link to="/" className="brand-lockup auth-logo"><span className="brand-mark"><i className="bi bi-stars" /></span>collab<span>connect</span></Link>
    <div className="eyebrow">{isRegister ? "A GOOD CONNECTION STARTS HERE" : "WELCOME BACK"}</div>
    <h1>{isRegister ? "Make room for\ngood things." : "Good to see\nyou again."}</h1>
    <p className="auth-subtitle">{isRegister ? "Create your free account and meet your next favorite collaborator." : "Pick up where you left off."}</p>
    {error && <Alert variant="danger">{error}</Alert>}
    <Form onSubmit={submit}>
      {isRegister && <>
        <Form.Label className="form-label">I’m joining as</Form.Label>
        <div className="role-picker mb-3">{["creator", "brand"].map((role) => <button key={role} type="button" onClick={() => setForm({ ...form, role })} className={form.role === role ? "role-option selected" : "role-option"}><i className={`bi ${role === "creator" ? "bi-camera" : "bi-bag-heart"}`} />{role === "creator" ? "A creator" : "A brand"}</button>)}</div>
        <Form.Group className="mb-3"><Form.Label>{form.role === "brand" ? "Your name" : "Your full name"}</Form.Label><Form.Control name="name" value={form.name} onChange={update} placeholder="Alex Morgan" autoComplete="name" required /></Form.Group>
        {form.role === "brand" && <Form.Group className="mb-3"><Form.Label>Company name</Form.Label><Form.Control name="companyName" value={form.companyName} onChange={update} placeholder="Your brand or studio" required /></Form.Group>}
      </>}
      <Form.Group className="mb-3"><Form.Label>Email address</Form.Label><Form.Control type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" autoComplete="email" required /></Form.Group>
      <Form.Group className="mb-4"><Form.Label>Password</Form.Label><Form.Control type="password" name="password" value={form.password} onChange={update} placeholder={isRegister ? "At least 8 characters" : "Your password"} minLength={isRegister ? 8 : undefined} autoComplete={isRegister ? "new-password" : "current-password"} required /></Form.Group>
      <Button type="submit" disabled={saving} className="button-primary auth-submit w-100">{saving ? "Just a moment…" : isRegister ? "Create my account" : "Log in"} <i className="bi bi-arrow-right" /></Button>
    </Form>
    <p className="auth-switch">{isRegister ? "Already part of the community?" : "New around here?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Log in" : "Create an account"}</Link></p>
    <div className="auth-demo"><i className="bi bi-info-circle" /><span>Trying the demo? Run <code>npm run seed</code> in backend. Creator: <code>creator@collabconnect.demo</code> · Password: <code>CollabDemo2026!</code></span></div>
  </section></main>;
}
