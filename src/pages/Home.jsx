import Header from "../components/Header/Header";
import Top from "../components/Top/Top";
import Elements from "../components/Elements/Elements";
import Advantages from "../components/Advantages/Advantages";
import Examples from "../components/Examples/Examples";
import Infographic from "../components/Infographic/Infographic";


export default function Home() {
  return (
    <>
      <Header />
      
      <main>
        <div class="inner inner--top inner--full">
          <Top />
          <Elements />
        </div>

        <Advantages />
        <Examples />
        <Infographic />
      </main>
    </>
  );
}