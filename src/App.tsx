import { useEffect, useRef } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { AskAster } from './components/AskAster'
import { ProjectPanel } from './components/ProjectPanel'
import { essay, milestones, projects, roles, skills } from './content'
import { startAster } from './aster/engine'
import { Guide, Aster, Words } from './aster/Aster'

const blog = 'https://blog.dhruvsaija.in'
const mail = 'mailto:dhruv@dhruvsaija.in'
const github = 'https://github.com/WalkingStatue'
const linkedin = 'https://www.linkedin.com/in/saijadhruv/'

export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => (canvas.current ? startAster(canvas.current) : undefined), [])

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="sky" aria-hidden="true" />
      <div className="aster-layer" aria-hidden="true">
        <canvas ref={canvas} className="aster-canvas" width="720" height="720" />
        <p className="aster-says" />
      </div>

      <header className="site-header">
        <a href="#" className="name">Dhruv Saija</a>
        <nav aria-label="Main">
          <a href="#projects">Work</a>
          <a href="#experience">Experience</a>
          <a href="#ask">Ask Aster</a>
          <a href={blog}>Notebook</a>
          <a href="#contact" className="keep">Contact</a>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className="hero" id="about" data-mood="calm">
          <div className="meet">
            <Aster />
            <p className="line"><Words text="Hi, I’m Aster. I live in Dhruv’s mood journal, but today I’m showing you around." /></p>
          </div>
          <div className="facts">
            <div>
              <h1>Dhruv Saija, AI Engineer in Ahmedabad</h1>
              <p>I build generative AI apps and automation at E2M Solutions, from the first client call to production.</p>
              <div className="actions">
                <a className="button" data-says="Already? I like you." href="#contact">Contact</a>
                <a href="#projects" data-says="This way.">See the work</a>
              </div>
            </div>
            <dl>
              <div><dt>Intern to AI Engineer</dt><dd>10 months</dd></div>
              <div><dt>IEEE–ITU GenAI for Good</dt><dd>Finalist</dd></div>
              <div><dt>Impact Creator Award</dt><dd>Q3 2025</dd></div>
            </dl>
          </div>
        </section>

        <section id="projects" aria-labelledby="projects-title">
          <h2 id="projects-title" className="sr-only">Projects</h2>
          {projects.map((project) => <ProjectPanel key={project.id} project={project} />)}
        </section>

        <section className="statement" data-mood="keep">
          <p><span><Words text="I own it end to end: the client call, the pipeline, the launch, and the quiet week after, when it has to keep working." /></span></p>
        </section>

        <section id="experience" className="split" data-mood="confident" aria-labelledby="experience-title">
          <div className="lead">
            <h2 id="experience-title">Ten months from intern to AI Engineer</h2>
            <p className="about">All at E2M Solutions in Ahmedabad.</p>
            <Guide says="Dhruv mentors the interns now, and was one about ten minutes ago." />
          </div>
          <ol className="rows">
            {roles.map((role) => (
              <li key={role.title}>
                <h3>{role.title}</h3>
                <p className="stack">{role.period}</p>
                <ul>{role.points.map((point) => <li key={point}>{point}</li>)}</ul>
              </li>
            ))}
          </ol>
        </section>

        <section id="skills" className="split" data-mood="good" aria-labelledby="skills-title">
          <div className="lead">
            <h2 id="skills-title">Tools, training and a few trophies</h2>
            <Guide says="I have 27 moods. This list is longer." />
          </div>
          <div className="rows">
            {skills.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <ul className="badges">{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
            {milestones.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <ul className="points">
                  {group.points.map((point) => (
                    <li key={point.name}><b>{point.name}</b> <span className="when">{point.when}</span><p>{point.text}</p></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="writing" className="split writing" data-mood="excited" aria-labelledby="writing-title">
          <div className="lead">
            <h2 id="writing-title">I write it down too</h2>
            <p className="about">Notes on AI systems, software and the judgment behind them.</p>
            <p className="visit"><a href={blog} data-says="Bring a snack.">Read the engineering notebook</a></p>
            <Guide says="This one is about an AI that believed old instructions. I feel seen." />
          </div>
          <article>
            <img src={essay.cover} alt="An open notebook with a fading map and a new lime green route." width="1672" height="941" loading="lazy" />
            <h3><a href={essay.href}>{essay.title}</a></h3>
            <p>{essay.description}</p>
            <p className="stack">{essay.minutes} minute read</p>
          </article>
        </section>

        <AskAster />

        <section id="contact" className="bye" data-mood="inLove" aria-labelledby="contact-title">
          <Aster />
          <h2 id="contact-title">Write to Dhruv. The reply comes in words, not faces.</h2>
          <div className="actions">
            <a className="button" data-says="A job! Say yes, Dhruv." href={`${mail}?subject=About%20a%20role`}>Email about a role</a>
            <a className="button" data-says="Ooh, something new to build." href={`${mail}?subject=About%20a%20project`}>Email about a project</a>
          </div>
          <p className="address"><a href={mail}>dhruv@dhruvsaija.in</a></p>
        </section>
      </main>

      <footer>
        <span>© {new Date().getFullYear()} Dhruv Saija</span>
        <a href={github}>GitHub</a>
        <a href={linkedin}>LinkedIn</a>
        <a href={blog}>Notebook</a>
      </footer>
      <Analytics />
    </>
  )
}
