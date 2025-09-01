import Header from "../components/Header/Header";
import BlogList from "../components/BlogList/BlogList";
import Infographic from "../components/Infographic/Infographic";

export default function Blog() {
  return (
    <>
      <div className="inner inner--top">
        <Header />
      </div>

      <main>
        <BlogList />
        <Infographic />
      </main>
    </>
  );
}