import Header from "../components/Header/Header";
import Elements from "../components/Elements/Elements";
import Error from "../components/Error/Error";
import Infographic from "../components/Infographic/Infographic";

export default function NotFound() {
  return (
    <>
      <Header />
      <main>
        <div className="inner inner--top inner--full">
          <Error />
          <Elements />
        </div>
        
        <Infographic/>
      </main>
    </>
  );
}