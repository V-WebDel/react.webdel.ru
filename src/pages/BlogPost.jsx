import Header from "../components/Header/Header";
import BlogPost from "../components/BlogPost/BlogPost";
import Infographic from "../components/Infographic/Infographic";

export default function Blog() {
  return (
    <>
      <Header />
      
      <main>
        <BlogPost />
        <Infographic />
      </main>
    </>
  );
}