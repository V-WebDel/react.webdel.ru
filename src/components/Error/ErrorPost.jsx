import Elements from "../Elements/Elements";

import "./Error.scss";

export default function Error() {

  return (
    <div className="inner inner--top inner--full">
      <section className="section--full error">
        <div className="error__wrap">
          <h2 className="error__title">Ошибка 404</h2>
          <p className="error__text">Извините, такой статьи в блоге не существует</p>
        </div>
      </section> 

      <Elements />
    </div>
    
  );
}