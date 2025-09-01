import Header from "../components/Header/Header";
import Contacts from "../components/Contacts/Contacts";

export default function Contact() {
  return (
    <>
      <div className="inner inner--top">
        <Header />
      </div>
      <main>
        <Contacts />
      </main>
    </>
  );
}