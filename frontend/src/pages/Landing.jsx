import { Button, Col, Container, Row } from "react-bootstrap";
import { Link } from "react-router-dom";

const steps = [
  { n: "01", icon: "bi-person-badge", title: "Show up as you", text: "Build a profile that captures your voice, your audience, and the work you love." },
  { n: "02", icon: "bi-search-heart", title: "Find your fit", text: "Discover thoughtful campaigns made for your niche, platforms, and community." },
  { n: "03", icon: "bi-stars", title: "Make it matter", text: "Pitch, partner, and build relationships that go far beyond a one-off post." }
];
const testimonials = [
  { quote: "For once, the brands reaching out actually understand my audience. That changes everything.", name: "Jules Parker", role: "Creator · Food & slow living", initials: "JP" },
  { quote: "We found creators who feel like an extension of our team, not just a line in a media plan.", name: "Renee Alvarez", role: "Founder · Goodwell Studio", initials: "RA" },
  { quote: "The best partnerships are built on shared values. CollabCo makes that first connection easy.", name: "Sam Okafor", role: "Creator · Wellness", initials: "SO" }
];

export default function Landing() {
  return <>
    <section className="hero-section">
      <Container>
        <Row className="align-items-center gy-5">
          <Col lg={6} className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> THE CREATOR PARTNERSHIP PLATFORM</div>
            <h1>Good things<br />happen when<br /><span>we create</span> together.</h1>
            <p className="hero-description">A more human way for creators and brands to find each other, make meaningful work, and grow together.</p>
            <div className="hero-actions">
              <Button as={Link} to="/register" className="button-primary">Find your people <i className="bi bi-arrow-up-right" /></Button>
              <Button as={Link} to="/campaigns" variant="link" className="button-text">Explore campaigns <i className="bi bi-arrow-right" /></Button>
            </div>
            <div className="hero-proof"><div className="avatar-stack"><span>J</span><span>M</span><span>A</span><span>+</span></div><div><strong>Made for the way you create</strong><small>Creators, founders & the in-between</small></div></div>
          </Col>
          <Col lg={6}>
            <div className="hero-art">
              <div className="hero-art-bg" />
              <div className="hero-note note-top"><span className="note-icon purple"><i className="bi bi-heart-fill" /></span><div><strong>It's a match!</strong><small>Sunday Supply × Maya Chen</small></div><i className="bi bi-three-dots note-dots" /></div>
              <div className="creator-card">
                <div className="creator-cover"><span className="cover-tag">CREATOR SPOTLIGHT</span><div className="portrait portrait-main">MC</div></div>
                <div className="creator-card-body"><div className="creator-title"><div><h3>Maya Chen</h3><p>Brooklyn, NY · Lifestyle creator</p></div><span className="verified"><i className="bi bi-patch-check-fill" /></span></div><div className="creator-stats"><div><strong>28.5k</strong><small>community</small></div><div><strong>4.9<span className="star"> ★</span></strong><small>creator rating</small></div><span className="niche-pill">slow living</span></div><div className="mini-campaign"><div className="mini-brand-icon">s.</div><div><small>NEW COLLABORATION</small><strong>A softer kind of Sunday</strong></div><i className="bi bi-arrow-up-right" /></div></div>
              </div>
              <div className="hero-note note-bottom"><span className="note-icon green"><i className="bi bi-check-lg" /></span><div><strong>Collaboration, made easy</strong><small>From first hello to final post</small></div></div>
              <div className="art-sparkle sparkle-one">✳</div><div className="art-sparkle sparkle-two">✦</div>
            </div>
          </Col>
        </Row>
      </Container>
    </section>

    <section className="trust-strip"><Container><span>GOOD COMPANY, GOOD COMPANY</span><div className="trust-brands"><b>goodwell</b><b className="serif-brand">Sunday Supply</b><b>ōra studio</b><b className="serif-brand">bloom / field</b><b>COMMON KIND</b></div></Container></section>

    <section className="section-pad" id="how-it-works"><Container>
      <div className="section-heading text-center"><div className="eyebrow justify-content-center">LESS SCROLLING, MORE SOUL</div><h2>A little more <span>human.</span><br />A lot more possibility.</h2><p>Great partnerships don't happen by accident. They start with the right people, in the right place.</p></div>
      <Row className="g-4 mt-4">{steps.map((step) => <Col md={4} key={step.n}><div className="step-card"><div className="step-top"><span>{step.n}</span><i className={`bi ${step.icon}`} /></div><h3>{step.title}</h3><p>{step.text}</p></div></Col>)}</Row>
    </Container></section>

    <section className="feature-section section-pad"><Container><Row className="align-items-center gy-5"><Col lg={6}><div className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</div><h2>Less inbox noise.<br /><span>More real connection.</span></h2><p className="feature-intro">Everything you need to turn a good introduction into work you're proud to put your name on.</p><div className="feature-list"><div><i className="bi bi-check2-circle" /> Partnerships that fit your values and your audience</div><div><i className="bi bi-check2-circle" /> Clear briefs, timelines, and budgets from day one</div><div><i className="bi bi-check2-circle" /> One thoughtful home for every collaboration</div></div><Button as={Link} to="/register" className="button-primary mt-4">Find your people <i className="bi bi-arrow-up-right" /></Button></Col><Col lg={6}><div className="feature-visual"><div className="feature-window"><div className="window-top"><span /><span /><span /><small>YOUR PARTNERSHIPS</small></div><div className="window-content"><div className="dashboard-greeting"><span>MONDAY, MAY 20</span><h4>Your next good thing.</h4></div><div className="window-metrics"><div><small>ACTIVE COLLABS</small><strong>03 <i>↗</i></strong></div><div><small>THIS MONTH</small><strong>$2,450</strong></div></div><div className="window-row"><span className="window-brand brand-lilac">s.</span><div><strong>Sunday Supply</strong><small>Content in progress</small></div><span className="status-chip">On track</span></div><div className="window-row"><span className="window-brand brand-peach">g.</span><div><strong>Goodwell Studio</strong><small>Brief received</small></div><span className="status-chip status-new">New brief</span></div><div className="window-row"><span className="window-brand brand-blue">ō</span><div><strong>Ora Botanicals</strong><small>Payment complete</small></div><span className="status-chip">Complete</span></div></div></div><div className="feature-float"><i className="bi bi-stars" /><span><strong>Your work, your way.</strong><small>Built for better partnerships</small></span></div></div></Col></Row></Container></section>

    <section className="audience-section section-pad"><Container><div className="section-heading text-center"><div className="eyebrow justify-content-center">TWO SIDES, ONE GOOD THING</div><h2>Made for people who<br />believe in <span>good work.</span></h2></div><Row className="g-4 mt-3"><Col md={6}><div className="audience-card creator-audience"><div className="audience-label">FOR CREATORS <i className="bi bi-arrow-up-right" /></div><h3>Your creativity<br />deserves a good match.</h3><p>Find brands that get your point of view. Do your best work. Get paid fairly and on time.</p><Link to="/register">Build your creator profile <i className="bi bi-arrow-right" /></Link><div className="audience-decoration"><span>✳</span><i className="bi bi-camera" /></div></div></Col><Col md={6}><div className="audience-card brand-audience"><div className="audience-label">FOR BRANDS <i className="bi bi-arrow-up-right" /></div><h3>Find the voice your<br />brand has been missing.</h3><p>Connect with creators your customers already trust. Make campaigns worth remembering.</p><Link to="/register?role=brand">Meet your next creator <i className="bi bi-arrow-right" /></Link><div className="audience-decoration"><span>✦</span><i className="bi bi-chat-heart" /></div></div></Col></Row></Container></section>

    <section className="stats-section"><Container><Row className="align-items-center gy-4"><Col lg={4}><div className="eyebrow">A GOOD PLACE TO START</div><h2>Small beginnings.<br /><span>Big creative energy.</span></h2></Col><Col lg={8}><Row className="stats-grid"><Col xs={4}><strong>12k<span>+</span></strong><small>good humans</small></Col><Col xs={4}><strong>3.8k</strong><small>partnerships made</small></Col><Col xs={4}><strong>4.9<span>/5</span></strong><small>community rating</small></Col></Row></Col></Row></Container></section>

    <section className="section-pad testimonial-section"><Container><div className="section-heading"><div className="eyebrow">KIND WORDS, REAL PEOPLE</div><h2>Don't just take<br />our <span>word for it.</span></h2></div><Row className="g-4 mt-3">{testimonials.map((item) => <Col md={4} key={item.name}><div className="quote-card"><div className="quote-stars">★★★★★</div><blockquote>“{item.quote}”</blockquote><div className="quote-person"><div className="quote-avatar">{item.initials}</div><div><strong>{item.name}</strong><small>{item.role}</small></div></div></div></Col>)}</Row></Container></section>

    <section className="cta-section"><Container><div className="cta-card"><div className="cta-sparkle">✳</div><div className="eyebrow justify-content-center">YOUR NEXT GOOD THING IS OUT THERE</div><h2>Let's make something<br /><span>worth talking about.</span></h2><p>Join the community building better partnerships, one good connection at a time.</p><Button as={Link} to="/register" className="button-light">Get started — it's free <i className="bi bi-arrow-up-right" /></Button></div></Container></section>
    <footer className="site-footer"><Container><div className="footer-main"><Link className="brand-lockup" to="/"><span className="brand-mark"><i className="bi bi-stars" /></span>Collab<span>Co</span></Link><p>Better partnerships. Brighter ideas.<br />A little more good in the work.</p><div className="footer-links"><Link to="/campaigns">Explore campaigns</Link><Link to="/register">Join the community</Link><a href="mailto:hello@collabco.example">Get in touch</a></div></div><div className="footer-bottom"><span>© 2026 CollabCo. Made for making good things.</span><span>Creator-first, always <i className="bi bi-heart-fill" /></span></div></Container></footer>
  </>;
}
