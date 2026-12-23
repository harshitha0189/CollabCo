import { Container, Nav, Navbar, Button } from "react-bootstrap";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navigation() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const leave = () => { logout(); navigate("/"); };
  return (
    <Navbar expand="lg" className="site-nav" sticky="top">
      <Container>
        <Navbar.Brand as={Link} to="/" className="brand-lockup">
          <span className="brand-mark"><i className="bi bi-stars" /></span>
          Collab<span>Co</span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-navigation" />
        <Navbar.Collapse id="main-navigation">
          <Nav className="mx-auto nav-links">
            <Nav.Link as={NavLink} to="/campaigns">Explore campaigns</Nav.Link>
            {user?.role === "brand" && <Nav.Link as={NavLink} to="/creators">Find creators</Nav.Link>}
            <a className="nav-link" href="/#how-it-works">How it works</a>
            {user && <Nav.Link as={NavLink} to="/dashboard">Dashboard</Nav.Link>}
          </Nav>
          <div className="nav-actions">
            {user ? <>
              <span className="nav-greeting d-none d-lg-inline">Hi, {user.name.split(" ")[0]}</span>
              <Button variant="outline-dark" size="sm" onClick={leave}>Log out</Button>
            </> : <>
              <Link className="nav-login" to="/login">Log in</Link>
              <Button as={Link} to="/register" className="button-primary button-small">Get started <i className="bi bi-arrow-up-right" /></Button>
            </>}
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
