import Header from "../components/Header/Header";
import Resume from "../components/Resume/Resume";
import Experience from "../components/Experience/Experience";

export default function Rezume() {
  return (
    <>
      <div className="inner inner--top">
        <Header />
      </div>

      <main>
        <Resume />
        <Experience />
      </main>
    </>
  );
}