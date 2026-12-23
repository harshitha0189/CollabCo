import { useEffect, useState } from "react";
import { Alert, Card, Col, Container, Form, Row } from "react-bootstrap";
import api, { errorMessage } from "../services/api.js";
import Loading from "../components/Loading.jsx";

export default function Creators() {
  const [creators, setCreators] = useState([]);
  const [niche, setNiche] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = async (value = "") => {
    setLoading(true);
    try {
      const { data } = await api.get("/creators", { params: value ? { niche: value } : {} });
      setCreators(data.creators); setError("");
    } catch (err) { setError(errorMessage(err)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  return <main className="inner-page"><section className="campaign-hero"><Container><div className="eyebrow"><span className="eyebrow-dot" /> PEOPLE MAKE THE PARTNERSHIP</div><h1>Meet your next<br /><span>great collaborator.</span></h1><p>Find voices with their own point of view, a community that trusts them, and a reason to care about your story.</p></Container></section><Container className="campaign-content">
    <Form className="filter-bar creator-search" onSubmit={(event) => { event.preventDefault(); load(niche); }}><Form.Control aria-label="Filter creators by niche" placeholder="Try a niche, like wellness or food…" value={niche} onChange={(event) => setNiche(event.target.value)} /><button className="button-primary filter-submit" type="submit"><i className="bi bi-search" /> Find creators</button></Form>
    {error && <Alert variant="danger">{error}</Alert>}
    {loading ? <Loading label="Finding thoughtful creators…" /> : creators.length ? <Row className="g-4">{creators.map((creator) => <Col md={6} lg={4} key={creator._id}><Card className="creator-directory-card h-100"><Card.Body><div className="directory-card-head"><div className="directory-avatar">{creator.user?.name?.slice(0, 1) || "C"}</div><div><h2>{creator.user?.name || "Creator"}</h2><small><i className="bi bi-geo-alt" /> {creator.location || "Location not listed"}</small></div></div><p className="directory-bio">{creator.bio || "A creator finding their voice and building a community around what they love."}</p><div className="directory-niches">{creator.niche?.length ? creator.niche.map((item) => <span key={item}>{item}</span>) : <span>Creator</span>}</div><div className="directory-meta"><span><i className="bi bi-people" /> {Number(creator.followers || 0).toLocaleString()} followers</span><span><i className="bi bi-star-fill" /> {creator.rating ? creator.rating.toFixed(1) : "New"}</span></div><div className="directory-socials">{Object.entries(creator.socials || {}).filter(([, url]) => url).map(([network, url]) => <a href={url} key={network} target="_blank" rel="noreferrer" aria-label={`${creator.user?.name}'s ${network}`}><i className={`bi ${network === "instagram" ? "bi-instagram" : network === "youtube" ? "bi-youtube" : network === "tiktok" ? "bi-tiktok" : "bi-globe"}`} /></a>)}</div></Card.Body></Card></Col>)}</Row> : error ? null : <div className="empty-state"><div><i className="bi bi-person-heart" /></div><h3>No creators found yet.</h3><p>Try another niche or check back as the community grows.</p></div>}
  </Container></main>;
}
