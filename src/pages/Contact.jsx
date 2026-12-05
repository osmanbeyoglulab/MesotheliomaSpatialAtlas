import { IconMail, IconPin } from '../components/Icons.jsx';

const BASE = import.meta.env.BASE_URL;

const PEOPLE = [
  { name: 'Hatice Osmanbeyoglu', role: 'Principal Investigator', email: 'osmanbeyogluhu@pitt.edu' },
  { name: 'Xiaojun Ma', role: 'Senior Software Engineer', email: 'xim33@pitt.edu' },
];

export default function Contact() {
  return (
    <div className="container section">
      <header className="page-head">
        <h1>Contact</h1>
        <p className="page-sub">Questions about the atlas, the data or the paper? Get in touch with the team.</p>
      </header>
      <div className="contact-grid">
        <div className="contact-col">
          <figure className="card contact-photo">
            <img
              src={`${BASE}img/murdoch-800.webp`}
              srcSet={`${BASE}img/murdoch-800.webp 800w, ${BASE}img/murdoch-1400.webp 1400w`}
              sizes="(max-width: 900px) 100vw, 560px"
              width="3564"
              height="2350"
              loading="lazy"
              decoding="async"
              alt="Murdoch building"
            />
          </figure>
          <div className="card address">
            <IconPin />
            <div>
              <div className="address-title">University of Pittsburgh, UPMC Hillman Cancer Center, Assembly Building</div>
              <div className="muted">3420 Forbes Avenue, Pittsburgh, PA 15213</div>
            </div>
          </div>
          <ul className="people">
            {PEOPLE.map((p) => (
              <li key={p.email} className="card person">
                <div className="avatar" aria-hidden>{p.name.split(' ').map((s) => s[0]).join('')}</div>
                <div>
                  <div className="person-name">{p.name}</div>
                  <div className="muted">{p.role}</div>
                  <a href={`mailto:${p.email}`} className="person-mail"><IconMail width="16" height="16" /> {p.email}</a>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="card map">
          <iframe
            title="Map of 3420 Forbes Avenue, Pittsburgh, PA 15213"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src="https://maps.google.com/maps?width=100%25&height=600&hl=en&q=3420%20Forbes%20Avenue%20Pittsburgh,%20PA%2015213&t=p&z=14&ie=UTF8&iwloc=B&output=embed"
          />
        </div>
      </div>
    </div>
  );
}
