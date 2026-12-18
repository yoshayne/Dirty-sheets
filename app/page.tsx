import { CHARACTERS, sidesUrl } from "@/lib/characters";
import { SITE, castingMailto } from "@/lib/site";
import AuditionForm from "./components/AuditionForm";

const FILMS = [
  { title: "From the Corner to the Castle", note: "Autobiographical film — My life. My journey. My testimony." },
  { title: "A Grandmother's Faith", note: "A true story of prayer, faith and the power of a grandmother." },
  { title: "Sleeping in Dirty Sheets", note: "A story of betrayal, pain and healing." },
  { title: "My Daddy Jeans (or) My Daddy Genes", note: "A comedy about identity, truth and family." },
  { title: "Mary Anne", note: "A powerful story of love, survival and redemption." },
];

const BOOKS = ["From the Corner to the Castle", "4 Bodies 2 Plots", "A Jack Boy's Diary", "4 My Man"];

const CREDENTIALS = [
  "4 published books",
  "5 feature film projects",
  "Professional screenwriter",
  "Independent film producer",
  "Technology entrepreneur — created, launched and patented the Pick & Choose social media app",
  "GED graduate & GED instructor — earned his GED in prison and taught other inmates to obtain theirs",
  "Screenplay development with BET-connected professionals",
  "Documentary producer — self-financed documentary now streaming on Tubi",
];

const THEMES = ["Faith", "Redemption", "Resilience", "Education", "Entrepreneurship", "Family", "Second Chances"];

function DownloadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4">
      <path d="M12 3v12m0 0-5-5m5 5 5-5M4 20h16" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <header className="nav">
        <a href="#top" className="nav-logo" aria-label="Sleeping in Dirty Sheets — home">
          <span>Sleeping in</span>
          <strong>Dirty Sheets</strong>
        </a>
        <nav aria-label="Main">
          <a href="#film">The Film</a>
          <a href="#characters">Characters</a>
          <a href="#info">Audition Info</a>
          <a href="#larry-everett">Larry Everett</a>
          <a href="#contact">Contact</a>
        </nav>
        <a href="#submit" className="btn btn-gold btn-sm">
          Submit Audition
        </a>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="hero">
          <img src="/images/hero.webp" alt="The cast of Sleeping in Dirty Sheets in a candlelit ballroom" className="hero-img" />
          <div className="hero-content">
            <h1 className="sr-only">Sleeping in Dirty Sheets — {SITE.tagline}</h1>
            <div className="casting-badge">
              <span>Casting Call</span>
              <small>Now Open</small>
            </div>
            <p className="dates-bar">
              <span>Filming Dates</span>
              <strong>{SITE.filmingDates}</strong>
              <span>{SITE.productionLocation}</span>
            </p>
            <p className="deadline">
              Deadline to submit: <strong>{SITE.submissionDeadline}</strong>
            </p>
            <p className="hero-sub">
              <span>Written by {SITE.writer}</span> · <span>Directed by {SITE.director}</span>
            </p>
            <div className="hero-actions">
              <a href="#characters" className="btn btn-gold btn-lg">
                Download Audition Sides
              </a>
              <a href="#submit" className="btn btn-outline btn-lg">
                Submit Your Audition
              </a>
            </div>
          </div>
        </section>

        {/* THE FILM */}
        <section id="film" className="section film-band">
          <div className="container film-grid">
            <div>
              <h2 className="h-italic">The Film</h2>
              <p>
                <em>Sleeping in Dirty Sheets</em> is a dramatic, adult relationship story about love, betrayal,
                temptation, and the high cost of keeping secrets. When marriage, money, and personal desires collide,
                seven people are forced to face the truth about what they really want and what they are willing to risk
                to get it.
              </p>
            </div>
            <div className="casting-box">
              <h2 className="h-italic">We Are Casting</h2>
              <p>
                Seven recurring roles for the feature film <em>Sleeping in Dirty Sheets</em>. Filming in{" "}
                {SITE.productionLocation}.
              </p>
              <p className="dates-inline">
                <strong>Filming dates: {SITE.filmingDatesLong}</strong>
              </p>
              <a href="#submit" className="btn btn-gold">
                Audition Now
              </a>
            </div>
          </div>
        </section>

        {/* CHARACTERS */}
        <section id="characters" className="section">
          <div className="container">
            <h2 className="h-spaced">The Characters</h2>
            <p className="lead center">
              Read the character descriptions below and download the audition sides for the role you want to read for.
              Each PDF contains two scenes with reader lines included.
            </p>
            <div className="cards">
              {CHARACTERS.map((c) => (
                <article key={c.id} className="card">
                  <div className="card-img">
                    <img src={c.image} alt={`${c.name}, ${c.role}`} loading="lazy" width={296} height={360} />
                  </div>
                  <div className="card-body">
                    <h3>{c.name}</h3>
                    <p className="card-role">{c.role}</p>
                    <p className="card-tag">{c.tagline}</p>
                    <p className="card-as">
                      <span>As written:</span> {c.asWritten}
                    </p>
                    <a
                      className="btn btn-gold btn-sm btn-block"
                      href={sidesUrl(c)}
                      download={c.downloadName}
                      type="application/pdf"
                      data-character={c.id}
                    >
                      <DownloadIcon /> Download Audition Sides
                    </a>
                    <a className="card-link" href={`#audition-${c.id}`}>
                      Audition for {c.name} →
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* NOTES */}
        <section id="info" className="section notes-band">
          <div className="container notes">
            <div className="note">
              <h3>Content Note</h3>
              <p>
                The script contains strong adult language and themes of infidelity, financial pressure, intimidation,
                and abuse. The sides keep the language of the scenes chosen; nothing explicit is required in the room.
              </p>
            </div>
            <div className="note note-gold">
              <h3>Intimacy Note</h3>
              <p>
                Several roles have scripted sexual or intimate scenes. These will be filmed on a <strong>closed set</strong>{" "}
                with an <strong>intimacy coordinator</strong>. Boundaries will be discussed and put in writing before any
                offer is made. <strong>No nudity or intimacy is required — or permitted — at the audition.</strong> You
                may ask questions at any point and may decline any intimate scene.
              </p>
            </div>
            <div className="note">
              <h3>How to Submit</h3>
              <ol>
                <li>Download the audition sides for your role.</li>
                <li>Record your two scenes with a reader. No physical contact.</li>
                <li>Upload the video to YouTube (unlisted), Vimeo or similar.</li>
                <li>Submit the form below with your headshot, video link and (optional) acting resume.</li>
              </ol>
            </div>
          </div>
        </section>

        {/* SUBMISSION FORM */}
        <section id="submit" className="section form-band">
          <div className="container narrow">
            <h2 className="h-spaced">Submit Your Audition</h2>
            <p className="deadline">
              Deadline to submit: <strong>{SITE.submissionDeadline}</strong>
            </p>
            <p className="lead center">
              All fields marked * are required. Submissions go directly to the casting team at{" "}
              <a href={`mailto:${SITE.castingEmail}`}>{SITE.castingEmail}</a>.
            </p>
            <AuditionForm />
          </div>
        </section>

        {/* LARRY EVERETT */}
        <section id="larry-everett" className="section about-band">
          <div className="container about-grid">
            <div>
              <h2 className="h-italic">About Larry Everett</h2>
              <p className="about-roles">Author | Screenwriter | Producer | Entrepreneur | Educator</p>
              <p>
                Larry Everett is a storyteller known for raw, relatable characters and real-life drama that explores
                love, family, faith, and the consequences of our choices. <em>From adversity to innovation. From vision
                to reality.</em>
              </p>
              <ul className="checks">
                {CREDENTIALS.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <div className="tubi">
                <span className="tubi-logo">tubi</span>
                <span>
                  Featured on Tubi
                  <br />
                  Self-financed documentary now streaming
                </span>
              </div>
            </div>
            <img
              className="about-img"
              src="/images/larry-everett.webp"
              alt="Larry Everett — Author, Screenwriter, Producer, Entrepreneur, Educator"
              loading="lazy"
            />
          </div>

          <div id="works" className="container works">
            <h3 className="h-spaced small-h">Explore Larry Everett&apos;s Works</h3>
            <div className="works-grid">
              <div>
                <h4>Film Portfolio</h4>
                <ul className="works-list">
                  {FILMS.map((f) => (
                    <li key={f.title}>
                      <strong>{f.title}</strong>
                      <span>{f.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4>Published Books</h4>
                <ul className="works-list">
                  {BOOKS.map((b) => (
                    <li key={b}>
                      <strong>{b}</strong>
                      <span>by Larry Everett</span>
                    </li>
                  ))}
                </ul>
                <h4>Core Themes</h4>
                <p className="themes">{THEMES.join(" · ")}</p>
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="section contact-band">
          <div className="container narrow center">
            <h2 className="h-spaced">Contact</h2>
            <p className="lead">Casting inquiries:</p>
            <p className="contact-email">
              <a href={castingMailto()}>{SITE.castingEmail}</a>
            </p>
            <p>{SITE.subjectInstruction}</p>
            <p className="dates-inline">
              <strong>Filming dates: {SITE.filmingDatesLong}</strong>
            </p>
            <p className="muted">Production location: {SITE.productionLocation}</p>
            <a href={castingMailto()} className="btn btn-outline">
              Email the Casting Team
            </a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container center">
          <h2 className="h-spaced small-h">Vision</h2>
          <p>To create powerful, authentic films that inspire, educate, entertain and change lives around the world.</p>
          <a href="#submit" className="btn btn-gold btn-lg">
            Submit Your Audition
          </a>
          <p className="small muted footer-legal">
            © {new Date().getFullYear()} Sleeping in Dirty Sheets · Written by {SITE.writer} · Directed by {SITE.director} ·{" "}
            <a href={`mailto:${SITE.castingEmail}`}>{SITE.castingEmail}</a>
          </p>
        </div>
      </footer>
    </>
  );
}
