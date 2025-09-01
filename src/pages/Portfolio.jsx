import Header from "../components/Header/Header";
import PortfolioList from "../components/PortfolioList/PortfolioList";
import Elements from "../components/Elements/Elements";
import Infographic from "../components/Infographic/Infographic";

export default function Portfolio() {
  return (
    <>
      <Header />
      <main>
        <div class="inner inner--top inner--full">
          <PortfolioList />
          <Elements />
        </div>

        <Infographic />
      </main>
    </>
  );
}