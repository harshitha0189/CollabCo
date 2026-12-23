import Navigation from "../components/Navigation.jsx";

export default function AppLayout({ children }) {
  return <>
    <Navigation />
    {children}
  </>;
}
