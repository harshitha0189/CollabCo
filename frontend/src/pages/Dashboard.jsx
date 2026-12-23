import { useEffect, useState } from "react";
import { Alert, Badge, Button, Card, Col, Container, Form, Modal, Row, Table } from "react-bootstrap";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import Loading from "../components/Loading.jsx";

const money = (amount) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount || 0);
const statusTone = { pending: "warning", shortlisted: "info", accepted: "success", rejected: "secondary", active: "success", completed: "primary", closed: "secondary" };

function StatCard({ icon, label, value, detail }) {
  return <Card className="stat-card"><Card.Body><div className="stat-icon"><i className={`bi ${icon}`} /></div><small>{label}</small><strong>{value}</strong>{detail && <span>{detail}</span>}</Card.Body></Card>;
}

function CreatorDashboard() {
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reviewDraft, setReviewDraft] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const [profileRes, appsRes, reviewsRes] = await Promise.all([
        api.get("/creators/me"), api.get("/applications/mine"), api.get("/reviews/me")
      ]);
      setProfile(profileRes.data.creator);
      setApplications(appsRes.data.applications);
      setReviews(reviewsRes.data.reviews);
      setError("");
    } catch (err) { setError(errorMessage(err)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true); setNotice("");
    try {
      const form = new FormData(event.currentTarget);
      const data = Object.fromEntries(form.entries());
      data.niche = data.niche.split(",").map((item) => item.trim()).filter(Boolean);
      data.followers = Number(data.followers || 0);
      data.socials = { instagram: data.instagram, tiktok: data.tiktok, youtube: data.youtube, website: data.website };
      data.portfolio = data.portfolio.split("\n").map((url) => url.trim()).filter(Boolean).map((url) => ({ title: url, url }));
      delete data.instagram; delete data.tiktok; delete data.youtube; delete data.website;
      setProfile((await api.put("/creators/me", data)).data.creator);
      setNotice("Your creator profile is saved.");
    } catch (err) { setError(errorMessage(err)); }
    finally { setSaving(false); }
  };
  const sendReview = async (event, application) => {
    event.preventDefault();
    const draft = reviewDraft[application._id];
    try {
      await api.post("/reviews", { campaignId: application.campaign._id, rating: Number(draft?.rating || 5), feedback: draft?.feedback || "" });
      setNotice("Your review has been shared.");
      await load();
    } catch (err) { setError(errorMessage(err)); }
  };

  if (loading) return <Loading />;
  return <DashboardShell title="Your creator space" subtitle="Your work, your partnerships, all in one place." icon="bi-camera">
    {error && <Alert variant="danger" dismissible onClose={() => setError("")}>{error}</Alert>}
    {notice && <Alert variant="success" dismissible onClose={() => setNotice("")}>{notice}</Alert>}
    <Row className="g-3 mb-4"><Col sm={6} lg={3}><StatCard icon="bi-send" label="APPLICATIONS" value={applications.length} detail="Your pitches, in progress" /></Col><Col sm={6} lg={3}><StatCard icon="bi-check2-circle" label="ACCEPTED" value={applications.filter((a) => a.status === "accepted").length} detail="Good things in motion" /></Col><Col sm={6} lg={3}><StatCard icon="bi-star" label="YOUR RATING" value={profile?.rating ? `${profile.rating.toFixed(1)} / 5` : "New"} detail="Built with every collab" /></Col><Col sm={6} lg={3}><StatCard icon="bi-people" label="YOUR REACH" value={Number(profile?.followers || 0).toLocaleString()} detail="Community members" /></Col></Row>

    <Row className="g-4"><Col lg={7}><section className="dashboard-panel"><div className="panel-heading"><div><span className="eyebrow">MAKE A GOOD FIRST IMPRESSION</span><h2>Your creator profile</h2></div><span className="panel-icon"><i className="bi bi-person-lines-fill" /></span></div>
      <Form onSubmit={saveProfile}><Form.Group className="mb-3"><Form.Label>About you</Form.Label><Form.Control as="textarea" rows={3} maxLength={1000} name="bio" defaultValue={profile?.bio} placeholder="Tell brands about your voice, your community, and the work you love…" /></Form.Group>
        <Row><Col md={6}><Form.Group className="mb-3"><Form.Label>Niches <span className="field-hint">Separate with commas</span></Form.Label><Form.Control name="niche" defaultValue={profile?.niche?.join(", ")} placeholder="Lifestyle, wellness" /></Form.Group></Col><Col md={6}><Form.Group className="mb-3"><Form.Label>Location</Form.Label><Form.Control name="location" defaultValue={profile?.location} placeholder="Brooklyn, NY" /></Form.Group></Col></Row>
        <Form.Group className="mb-3"><Form.Label>Follower count</Form.Label><Form.Control type="number" min="0" name="followers" defaultValue={profile?.followers || 0} /></Form.Group>
        <div className="social-fields"><Form.Group><Form.Label>Instagram URL</Form.Label><Form.Control type="url" name="instagram" defaultValue={profile?.socials?.instagram} placeholder="https://instagram.com/…" /></Form.Group><Form.Group><Form.Label>TikTok URL</Form.Label><Form.Control type="url" name="tiktok" defaultValue={profile?.socials?.tiktok} placeholder="https://tiktok.com/@…" /></Form.Group><Form.Group><Form.Label>YouTube URL</Form.Label><Form.Control type="url" name="youtube" defaultValue={profile?.socials?.youtube} placeholder="Channel link" /></Form.Group><Form.Group><Form.Label>Portfolio URL</Form.Label><Form.Control type="url" name="website" defaultValue={profile?.socials?.website} placeholder="Your work online" /></Form.Group></div>
        <Form.Group className="mt-3"><Form.Label>Portfolio links <span className="field-hint">One URL per line</span></Form.Label><Form.Control as="textarea" rows={2} name="portfolio" defaultValue={profile?.portfolio?.map((item) => item.url).join("\n")} placeholder="https://your-work.example/project" /></Form.Group>
        <Button type="submit" className="button-primary mt-3" disabled={saving}>{saving ? "Saving…" : "Save profile"} <i className="bi bi-arrow-right" /></Button>
      </Form>
    </section></Col><Col lg={5}><section className="dashboard-panel application-panel"><div className="panel-heading"><div><span className="eyebrow">WHAT'S IN MOTION</span><h2>My applications</h2></div><Link className="text-link" to="/campaigns">Find a collab <i className="bi bi-arrow-up-right" /></Link></div>
      {applications.length ? <div className="application-list">{applications.map((application) => <div className="application-item" key={application._id}><div className="application-item-top"><span className="campaign-brand-avatar">{application.campaign?.brand?.companyName?.slice(0, 1) || "C"}</span><Badge bg={statusTone[application.status]}>{application.status}</Badge></div><h3>{application.campaign?.title || "Campaign"}</h3><p>{application.campaign?.brand?.companyName} · {new Date(application.createdAt).toLocaleDateString()}</p><div className="pitch-preview">{application.pitch}</div>
        {application.status === "accepted" && application.campaign?.status === "completed" && <Form onSubmit={(e) => sendReview(e, application)} className="review-form"><Form.Label>Rate this collaboration</Form.Label><div className="review-inputs"><Form.Select aria-label="Rating" value={reviewDraft[application._id]?.rating || "5"} onChange={(e) => setReviewDraft({ ...reviewDraft, [application._id]: { ...reviewDraft[application._id], rating: e.target.value } })}><option value="5">★★★★★ · Loved it</option><option value="4">★★★★ · Great</option><option value="3">★★★ · Good</option><option value="2">★★ · Fair</option><option value="1">★ · Needs work</option></Form.Select><Form.Control placeholder="A few words about the experience…" value={reviewDraft[application._id]?.feedback || ""} onChange={(e) => setReviewDraft({ ...reviewDraft, [application._id]: { ...reviewDraft[application._id], feedback: e.target.value } })} required /></div><Button size="sm" type="submit" variant="outline-dark" className="mt-2">Share review</Button></Form>}
      </div>)}</div> : <div className="compact-empty"><i className="bi bi-send" /><p>Your next opportunity is out there.</p><Link to="/campaigns">Explore campaigns <i className="bi bi-arrow-right" /></Link></div>}
    </section><section className="dashboard-panel reviews-panel mt-4"><div className="panel-heading"><div><span className="eyebrow">KIND WORDS</span><h2>Reviews</h2></div><span className="rating-score"><i className="bi bi-star-fill" /> {profile?.rating ? profile.rating.toFixed(1) : "—"}</span></div>{reviews.length ? reviews.map((review) => <div className="review-row" key={review._id}><span className="review-rating">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span><p>“{review.feedback}”</p><small>{review.author?.name} · {review.campaign?.title}</small></div>) : <p className="subtle-copy">Reviews appear after completed collaborations.</p>}</section></Col></Row>
  </DashboardShell>;
}

function BrandDashboard() {
  const [profile, setProfile] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [applications, setApplications] = useState({});
  const [expanded, setExpanded] = useState("");
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const load = async () => {
    setLoading(true);
    try {
      const [profileRes, campaignRes, applicationsRes] = await Promise.all([
        api.get("/brands/me"), api.get("/campaigns/mine"), api.get("/applications/brand")
      ]);
      const grouped = applicationsRes.data.applications.reduce((result, application) => {
        const campaignId = application.campaign?._id;
        if (campaignId) result[campaignId] = [...(result[campaignId] || []), application];
        return result;
      }, {});
      setProfile(profileRes.data.brand); setCampaigns(campaignRes.data.campaigns); setApplications(grouped); setError("");
    } catch (err) { setError(errorMessage(err)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const saveProfile = async (event) => {
    event.preventDefault(); setSaving(true);
    try {
      const data = Object.fromEntries(new FormData(event.currentTarget).entries());
      setProfile((await api.put("/brands/me", data)).data.brand);
      setNotice("Your brand profile is saved.");
    } catch (err) { setError(errorMessage(err)); }
    finally { setSaving(false); }
  };
  const saveCampaign = async (event) => {
    event.preventDefault(); setSaving(true); setError("");
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    data.budget = Number(data.budget);
    try {
      if (editing?._id) await api.put(`/campaigns/${editing._id}`, data);
      else await api.post("/campaigns", data);
      setNotice(editing?._id ? "Campaign updated." : "Campaign is live. Here's to a good match.");
      setEditing(null); await load();
    } catch (err) { setError(errorMessage(err)); }
    finally { setSaving(false); }
  };
  const removeCampaign = async (campaign) => {
    if (!window.confirm(`Delete “${campaign.title}”? This cannot be undone.`)) return;
    try { await api.delete(`/campaigns/${campaign._id}`); setNotice("Campaign deleted."); await load(); }
    catch (err) { setError(errorMessage(err)); }
  };
  const loadApplications = async (campaignId) => {
    setExpanded(expanded === campaignId ? "" : campaignId);
    if (applications[campaignId]) return;
    try {
      const { data } = await api.get(`/campaigns/${campaignId}/applications`);
      setApplications({ ...applications, [campaignId]: data.applications });
    } catch (err) { setError(errorMessage(err)); }
  };
  const setApplicationStatus = async (applicationId, status, campaignId) => {
    try {
      await api.patch(`/applications/${applicationId}`, { status });
      const { data } = await api.get(`/campaigns/${campaignId}/applications`);
      setApplications({ ...applications, [campaignId]: data.applications });
      setNotice(`Application ${status}.`);
    } catch (err) { setError(errorMessage(err)); }
  };
  const reviewCreator = async (event, campaign, creatorUserId) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      await api.post("/reviews", { campaignId: campaign._id, recipientId: creatorUserId, rating: Number(data.rating), feedback: data.feedback });
      setNotice("Creator review shared.");
    } catch (err) { setError(errorMessage(err)); }
  };
  if (loading) return <Loading />;
  return <DashboardShell title="Your brand studio" subtitle="Build your next great partnership, thoughtfully." icon="bi-bag-heart">
    {error && <Alert variant="danger" dismissible onClose={() => setError("")}>{error}</Alert>}{notice && <Alert variant="success" dismissible onClose={() => setNotice("")}>{notice}</Alert>}
    <Row className="g-3 mb-4"><Col sm={6} lg={3}><StatCard icon="bi-megaphone" label="CAMPAIGNS" value={campaigns.length} detail="Your creative briefs" /></Col><Col sm={6} lg={3}><StatCard icon="bi-send" label="APPLICATIONS" value={Object.values(applications).flat().length} detail="Creator pitches received" /></Col><Col sm={6} lg={3}><StatCard icon="bi-lightning-charge" label="ACTIVE" value={campaigns.filter((c) => c.status === "active").length} detail="Open to collaboration" /></Col><Col sm={6} lg={3}><StatCard icon="bi-star" label="BRAND RATING" value={profile?.rating ? profile.rating.toFixed(1) : "New"} detail="From your collaborators" /></Col></Row>
    <Row className="g-4"><Col lg={4}><section className="dashboard-panel"><div className="panel-heading"><div><span className="eyebrow">THE PEOPLE BEHIND THE BRAND</span><h2>Brand profile</h2></div></div><Form onSubmit={saveProfile}><Form.Group className="mb-3"><Form.Label>Company name</Form.Label><Form.Control name="companyName" defaultValue={profile?.companyName} required /></Form.Group><Form.Group className="mb-3"><Form.Label>About your brand</Form.Label><Form.Control as="textarea" rows={4} name="description" defaultValue={profile?.description} placeholder="What do you make, and what do you believe in?" /></Form.Group><Row><Col><Form.Group className="mb-3"><Form.Label>Industry</Form.Label><Form.Control name="industry" defaultValue={profile?.industry} /></Form.Group></Col><Col><Form.Group className="mb-3"><Form.Label>Location</Form.Label><Form.Control name="location" defaultValue={profile?.location} /></Form.Group></Col></Row><Form.Group className="mb-3"><Form.Label>Website</Form.Label><Form.Control type="url" name="website" defaultValue={profile?.website} placeholder="https://…" /></Form.Group><Button type="submit" className="button-primary" disabled={saving}>{saving ? "Saving…" : "Save profile"} <i className="bi bi-arrow-right" /></Button></Form></section></Col>
      <Col lg={8}><section className="dashboard-panel"><div className="panel-heading"><div><span className="eyebrow">LET'S MAKE SOMETHING GOOD</span><h2>{editing?._id ? "Edit campaign" : "Post a campaign"}</h2></div>{editing && <Button variant="link" onClick={() => setEditing(null)}>Cancel edit</Button>}</div>
        <Form onSubmit={saveCampaign} key={editing?._id || "new-campaign"}><Row><Col md={7}><Form.Group className="mb-3"><Form.Label>Campaign title</Form.Label><Form.Control name="title" defaultValue={editing?.title} placeholder="A softer kind of Sunday" required maxLength={120} /></Form.Group></Col><Col md={5}><Form.Group className="mb-3"><Form.Label>Niche</Form.Label><Form.Control name="niche" defaultValue={editing?.niche} placeholder="Lifestyle" required /></Form.Group></Col></Row><Form.Group className="mb-3"><Form.Label>Campaign description</Form.Label><Form.Control as="textarea" rows={3} name="description" defaultValue={editing?.description} placeholder="What will creators make, and why does it matter?" required maxLength={2000} /></Form.Group><Row><Col md={4}><Form.Group className="mb-3"><Form.Label>Budget (USD)</Form.Label><Form.Control type="number" min="0" name="budget" defaultValue={editing?.budget} required /></Form.Group></Col><Col md={4}><Form.Group className="mb-3"><Form.Label>Platform</Form.Label><Form.Select name="platform" defaultValue={editing?.platform || "Instagram"}>{["Instagram", "TikTok", "YouTube", "Any platform"].map((v) => <option key={v}>{v}</option>)}</Form.Select></Form.Group></Col><Col md={4}><Form.Group className="mb-3"><Form.Label>Application deadline</Form.Label><Form.Control type="date" name="deadline" defaultValue={editing?.deadline?.slice(0, 10)} min={new Date().toISOString().slice(0, 10)} required /></Form.Group></Col></Row><Form.Group className="mb-3"><Form.Label>What you’re looking for</Form.Label><Form.Control as="textarea" rows={2} name="requirements" defaultValue={editing?.requirements} placeholder="Deliverables, usage rights, or other expectations" /></Form.Group><Row><Col md={8}><Form.Group className="mb-3"><Form.Label>Target audience</Form.Label><Form.Control name="audience" defaultValue={editing?.audience} placeholder="e.g. US, 22–38, mindful living" /></Form.Group></Col>{editing && <Col md={4}><Form.Group className="mb-3"><Form.Label>Campaign status</Form.Label><Form.Select name="status" defaultValue={editing.status}><option value="active">Active</option><option value="completed">Completed</option><option value="closed">Closed</option></Form.Select></Form.Group></Col>}</Row><Button type="submit" className="button-primary" disabled={saving}>{saving ? "Saving…" : editing?._id ? "Save changes" : "Publish campaign"} <i className="bi bi-arrow-right" /></Button></Form>
      </section>
      <section className="dashboard-panel mt-4"><div className="panel-heading"><div><span className="eyebrow">GOOD WORK IN PROGRESS</span><h2>Your campaigns <span className="panel-count">{campaigns.length}</span></h2></div></div>
        {campaigns.length ? <div className="brand-campaign-list">{campaigns.map((campaign) => <div className="brand-campaign" key={campaign._id}><div className="brand-campaign-head"><div><Badge bg={statusTone[campaign.status]}>{campaign.status}</Badge><h3>{campaign.title}</h3><p>{campaign.niche} · {campaign.platform} · {money(campaign.budget)} · Deadline {new Date(campaign.deadline).toLocaleDateString()}</p></div><div className="campaign-actions"><Button size="sm" variant="outline-dark" onClick={() => setEditing(campaign)}><i className="bi bi-pencil" /> Edit</Button><Button size="sm" variant="outline-danger" onClick={() => removeCampaign(campaign)} aria-label={`Delete ${campaign.title}`}><i className="bi bi-trash" /></Button></div></div><Button variant="link" className="applications-toggle" onClick={() => loadApplications(campaign._id)}><i className={`bi ${expanded === campaign._id ? "bi-chevron-up" : "bi-people"}`} /> {expanded === campaign._id ? "Hide applications" : "View applications"}</Button>
          {expanded === campaign._id && <div className="creator-applications">{applications[campaign._id] ? applications[campaign._id].length ? applications[campaign._id].map((application) => <div className="creator-application" key={application._id}><div className="creator-app-info"><div className="creator-app-avatar">{application.creator?.user?.name?.slice(0, 1) || "C"}</div><div><strong>{application.creator?.user?.name}</strong><small>{application.creator?.niche?.join(" · ")} · {Number(application.creator?.followers || 0).toLocaleString()} followers</small></div><Badge bg={statusTone[application.status]}>{application.status}</Badge></div><p className="creator-pitch">{application.pitch}</p><div className="creator-app-actions"><Button size="sm" variant="outline-dark" onClick={() => setApplicationStatus(application._id, "shortlisted", campaign._id)}>Shortlist</Button><Button size="sm" variant="success" onClick={() => setApplicationStatus(application._id, "accepted", campaign._id)}>Accept</Button><Button size="sm" variant="outline-secondary" onClick={() => setApplicationStatus(application._id, "rejected", campaign._id)}>Decline</Button></div>
            {campaign.status === "completed" && application.status === "accepted" && <Form onSubmit={(e) => reviewCreator(e, campaign, application.creator.user._id)} className="brand-review-form"><Form.Select name="rating" aria-label="Creator rating"><option value="5">★★★★★ · 5</option><option value="4">★★★★ · 4</option><option value="3">★★★ · 3</option><option value="2">★★ · 2</option><option value="1">★ · 1</option></Form.Select><Form.Control name="feedback" placeholder="Write a creator review…" required /><Button size="sm" type="submit" variant="outline-dark">Review creator</Button></Form>}</div>) : <p className="subtle-copy">No applications received yet.</p> : <Loading label="Loading applications…" />}</div>}
        </div>)}</div> : <div className="compact-empty"><i className="bi bi-megaphone" /><p>Your first good brief starts here.</p></div>}
      </section></Col></Row>
  </DashboardShell>;
}

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const load = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, campaignsRes] = await Promise.all([api.get("/admin/stats"), api.get("/admin/users"), api.get("/admin/campaigns")]);
      setStats(statsRes.data.stats); setUsers(usersRes.data.users); setCampaigns(campaignsRes.data.campaigns);
    } catch (err) { setError(errorMessage(err)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const removeUser = async (id, name) => {
    if (!window.confirm(`Remove ${name}'s account? This cannot be undone.`)) return;
    try { await api.delete(`/admin/users/${id}`); setNotice("User account removed."); await load(); }
    catch (err) { setError(errorMessage(err)); }
  };
  const removeCampaign = async (campaign) => {
    if (!window.confirm(`Remove “${campaign.title}”? This cannot be undone.`)) return;
    try { await api.delete(`/admin/campaigns/${campaign._id}`); setNotice("Campaign removed."); await load(); }
    catch (err) { setError(errorMessage(err)); }
  };
  if (loading) return <Loading />;
  return <DashboardShell title="Platform overview" subtitle="A thoughtful view of the community you’re building." icon="bi-shield-check">
    {error && <Alert variant="danger">{error}</Alert>}{notice && <Alert variant="success" dismissible onClose={() => setNotice("")}>{notice}</Alert>}
    <Row className="g-3 mb-4">{[["bi-people", "TOTAL USERS", stats?.users], ["bi-camera", "CREATORS", stats?.creators], ["bi-bag-heart", "BRANDS", stats?.brands], ["bi-megaphone", "CAMPAIGNS", stats?.campaigns], ["bi-send", "APPLICATIONS", stats?.applications]].map(([icon, label, value]) => <Col xs={6} lg key={label}><StatCard icon={icon} label={label} value={value ?? "—"} detail="Platform total" /></Col>)}</Row>
    <section className="dashboard-panel"><div className="panel-heading"><div><span className="eyebrow">COMMUNITY</span><h2>Registered users</h2></div><span className="panel-count">{users.length}</span></div><div className="table-responsive"><Table hover className="admin-table align-middle"><thead><tr><th>NAME</th><th>EMAIL</th><th>ROLE</th><th>JOINED</th><th /></tr></thead><tbody>{users.map((user) => <tr key={user._id}><td className="fw-semibold">{user.name}</td><td>{user.email}</td><td><Badge bg={user.role === "admin" ? "dark" : user.role === "brand" ? "info" : "primary"}>{user.role}</Badge></td><td>{new Date(user.createdAt).toLocaleDateString()}</td><td><Button size="sm" variant="outline-danger" aria-label={`Remove ${user.name}`} onClick={() => removeUser(user._id, user.name)} disabled={user.role === "admin"}><i className="bi bi-trash" /></Button></td></tr>)}</tbody></Table></div></section>
    <section className="dashboard-panel mt-4"><div className="panel-heading"><div><span className="eyebrow">CONTENT MODERATION</span><h2>Campaigns</h2></div><span className="panel-count">{campaigns.length}</span></div><div className="admin-campaign-list">{campaigns.map((campaign) => <div key={campaign._id}><div><strong>{campaign.title}</strong><small>{campaign.brand?.companyName} · {campaign.niche} · {campaign.status}</small></div><Button size="sm" variant="outline-danger" onClick={() => removeCampaign(campaign)} aria-label={`Remove ${campaign.title}`}><i className="bi bi-trash" /></Button></div>)}</div></section>
  </DashboardShell>;
}

function DashboardShell({ title, subtitle, icon, children }) {
  const { user } = useAuth();
  return <main className="dashboard-page"><Container><div className="dashboard-welcome"><div className="welcome-icon"><i className={`bi ${icon}`} /></div><div><div className="eyebrow">{user?.role?.toUpperCase()} DASHBOARD</div><h1>{title}, <span>{user?.name?.split(" ")[0]}.</span></h1><p>{subtitle}</p></div><Link to="/campaigns" className="button-primary dashboard-top-link">{user?.role === "creator" ? "Explore campaigns" : "Browse opportunities"} <i className="bi bi-arrow-up-right" /></Link></div>{children}</Container></main>;
}

export default function Dashboard() {
  const { user } = useAuth();
  return user?.role === "creator" ? <CreatorDashboard /> : user?.role === "brand" ? <BrandDashboard /> : <AdminDashboard />;
}
