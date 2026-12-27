import { useState } from 'react'
import type { Project } from '../content'
import { Guide } from '../aster/Aster'
import type { Mood } from '../aster/moods'
import { Drawing } from './Drawing'
import { MoodYear } from './MoodYear'
import { RescueGrid } from './RescueGrid'

export function ProjectPanel({ project }: { project: Project }) {
  const [mood, setMood] = useState<Mood>(project.mood)
  const { picture, link } = project
  return (
    <article id={project.id} className="project" data-mood={mood}>
      <div>
        <h3>{project.title}</h3>
        <p className="about">{project.description}</p>
        <p className="stack">{project.stack}</p>
        {link && <p className="visit"><a href={link.href} data-says={link.says}>{link.label}</a></p>}
        <Guide says={project.says} />
      </div>
      <div className="picture">
        {picture === 'year' ? (
          <MoodYear mood={mood} onMood={setMood} />
        ) : picture === 'rescue' ? (
          <RescueGrid onStuck={(stuck) => setMood(stuck ? 'anxious' : project.mood)} />
        ) : (
          <Drawing name={picture} />
        )}
      </div>
    </article>
  )
}
