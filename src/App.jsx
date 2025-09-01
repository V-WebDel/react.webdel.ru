import { BrowserRouter as Router, Routes, Route } from "react-router-dom";


import Home from "./pages/Home";
import Rezume from "./pages/Rezume";
import Portfolio from "./pages/Portfolio";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import Footer from "./components/Footer/Footer";
import ButtonUp from "./components/ButtonUp/ButtonUp";

export default function App() {
  return (
    <Router>
      <div className="wrapper">
 
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/rezume" element={<Rezume />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>

        <Footer />
        <ButtonUp threshold={1000} />

      </div>
    </Router>
  );
}
