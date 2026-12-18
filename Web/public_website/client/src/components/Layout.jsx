import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Layout({ children }) {
  return (
    <div className="shell">
      <Navbar />
      <main className="container main">{children}</main>
      <Footer />
    </div>
  );
}
