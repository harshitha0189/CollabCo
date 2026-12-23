import { useEffect, useState } from "react";
import { Alert, Button, Card, Col, Container, Form, Modal, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import Loading from "../components/Loading.jsx";

const money = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value || 0);
export default function Campaigns() {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ search: "", niche: "", platform: "" });
  const [active, setActive] = useState(null);
  const [pitch, setPitch] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedbackVariant, setFeedbackVariant] = useState("success");
  const [submitting, setSubmitting] = useState(false);

  const load = async (query = filters) => {
    setLoading(true);
    try {
      const { data } = await api.get("/campaigns", { params: Object.fromEntries(Object.entries(query).filter(([, value]) => value)) });
      setCampaigns(data.campaigns);
      setError("");
    } catch (err) { setError(errorMessage(err)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load({ search: "", niche: "", platform: "" }); }, []);
  const apply = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/campaigns/${active._id}/applications`, { pitch });
      setActive(null); setPitch(""); setFeedbackVariant("success"); setFeedback("Application sent. You can follow its progress from your dashboard.");
    } catch (err) { setFeedbackVariant("danger"); setFeedback(errorMessage(err)); }
    finally { setSubmitting(false); }
  };

  return <main className="inner-page"><section className="campaign-hero"><Container><div className="eyebrow"><span className="eyebrow-dot" /> FIND YOUR NEXT GOOD THING</div><h1>Work that feels<br /><span>like you.</span></h1><p>Real briefs from brands looking for your perspective. Find a good fit and make something worth sharing.</p><div className="campaign-count"><i className="bi bi-stars" /> {campaigns.length} opportunities worth a look</div></Container></section>
    <Container className="campaign-content">
      {feedback && <Alert variant={feedbackVariant} dismissible onClose={() => setFeedback("")}>{feedback}</Alert>}
      <Form onSubmit={(e) => { e.preventDefault(); load(); }} className="filter-bar">
        <Form.Control aria-label="Search campaigns" placeholder="Search campaigns…" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <Form.Select aria-label="Niche" value={filters.niche} onChange={(e) => setFilters({ ...filters, niche: e.target.value })}><option value="">Every niche</option>{["Lifestyle", "Wellness", "Beauty", "Food", "Fashion", "Travel", "Technology"].map((v) => <option key={v}>{v}</option>)}</Form.Select>
        <Form.Select aria-label="Platform" value={filters.platform} onChange={(e) => setFilters({ ...filters, platform: e.target.value })}><option value="">Every platform</option>{["Instagram", "TikTok", "YouTube", "Any platform"].map((v) => <option key={v}>{v}</option>)}</Form.Select>
        <Button type="submit" className="button-primary filter-submit"><i className="bi bi-search" /> Search</Button>
      </Form>
      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <Loading label="Finding good-fit campaigns…" /> : campaigns.length ? <Row className="g-4">{campaigns.map((campaign) => <Col md={6} lg={4} key={campaign._id}><Card className="campaign-card h-100"><Card.Body>
        <div className="campaign-card-top"><span className="campaign-brand-avatar">{campaign.brand?.companyName?.slice(0, 1) || "C"}</span><span className="campaign-type">{campaign.niche}</span></div>
        <small className="campaign-brand-name">{campaign.brand?.companyName || campaign.brand?.user?.name || "A creative brand"}</small>
        <Card.Title>{campaign.title}</Card.Title><Card.Text>{campaign.description}</Card.Text>
        <div className="campaign-details"><span><i className="bi bi-currency-dollar" /> {money(campaign.budget)}</span><span><i className="bi bi-camera-video" /> {campaign.platform}</span></div>
        <div className="campaign-deadline"><i className="bi bi-calendar3" /> Apply by {new Date(campaign.deadline).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</div>
        <Button className="campaign-apply" onClick={() => { setActive(campaign); setFeedback(""); }} disabled={user?.role && user.role !== "creator"}>{user?.role === "creator" ? "View & apply" : user ? "Creator accounts only" : "Sign in to apply"} <i className="bi bi-arrow-up-right" /></Button>
      </Card.Body></Card></Col>)}</Row> : error ? null : <div className="empty-state"><div><i className="bi bi-compass" /></div><h3>No campaigns found just yet.</h3><p>Try adjusting your filters, or check back soon for new opportunities.</p><Button variant="outline-dark" onClick={() => { const clean = { search: "", niche: "", platform: "" }; setFilters(clean); load(clean); }}>Clear filters</Button></div>}
    </Container>
    <Modal show={Boolean(active)} onHide={() => setActive(null)} centered><Modal.Header closeButton><Modal.Title>{active?.title}</Modal.Title></Modal.Header><Modal.Body>{active && <><div className="modal-meta">{active.brand?.companyName} · {active.niche} · {money(active.budget)}</div><p className="mt-3">{active.description}</p>{active.requirements && <div className="brief-box"><strong>What they’re looking for</strong><p>{active.requirements}</p></div>}<p><strong>Audience:</strong> {active.audience || "Open to your point of view"}</p>
      {!user ? <Alert variant="info">Sign in as a <Link to="/login" className="text-link">creator</Link> to send an application.</Alert> : user.role !== "creator" ? <Alert variant="info">Campaign applications are for creator accounts.</Alert> : <Form onSubmit={apply}><Form.Group><Form.Label>Your pitch</Form.Label><Form.Control as="textarea" rows={4} maxLength={1200} placeholder="Tell the brand why this feels like a good fit…" value={pitch} onChange={(e) => setPitch(e.target.value)} required /></Form.Group><Button type="submit" className="button-primary mt-3 w-100" disabled={submitting}>{submitting ? "Sending…" : "Send application"} <i className="bi bi-arrow-right" /></Button></Form>}</>}</Modal.Body></Modal>
  </main>;
}
