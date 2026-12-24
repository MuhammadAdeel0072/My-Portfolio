import { FiArrowUpRight, FiGithub } from 'react-icons/fi';
import Section from './Section';
import Heading from './Heading';
import PhonePair from './PhonePair';
import FlowSteps from './FlowSteps';
import ProjectList from './ProjectList';
import { projects, showcases } from '@/content/portfolio';
import type { Project, Showcase } from '@/content/portfolio';

/** The phones stand on each app's own colour: Hunar's green, FoodLink's amber. */
const STAGES: Record<number, string> = {
  16: 'bg-[linear-gradient(155deg,#12694a,#0a3d2a)]',
  17: 'bg-[linear-gradient(155deg,#dfae57,#a8752a)]',
};

function ProjectShowcase({ showcase, project, flip }: { showcase: Showcase; project: Project; flip: boolean }) {
  return (
    <article data-reveal aria-labelledby={`showcase-${project.id}`} className="panel overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
          <p className="text-sm font-medium text-text-muted">{project.subtitle}</p>
          <h3 id={`showcase-${project.id}`} className="type-title mt-1 text-text">{project.title}</h3>
          <p className="type-item mt-3 max-w-md text-text">{showcase.headline}</p>
          <p className="mt-3 max-w-md leading-relaxed text-text-secondary">{project.description}</p>
          <p className="mt-4 max-w-md border-l-2 border-accent-secondary pl-3 text-[0.9375rem] text-text-secondary">{showcase.statusNote}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            {project.live ? (
              <a href={project.live} target="_blank" rel="noopener noreferrer" className="btn btn-solid">
                Open the web version
                <FiArrowUpRight aria-hidden="true" />
              </a>
            ) : null}
            <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn btn-line">
              <FiGithub aria-hidden="true" />
              {project.title} on GitHub
            </a>
          </div>
        </div>
        <div className={`relative h-[21rem] overflow-hidden px-6 pt-10 sm:h-[30rem] sm:pt-14 lg:h-auto lg:min-h-[34rem] ${flip ? 'lg:order-first' : ''} ${STAGES[project.id] ?? 'bg-background-tertiary'}`}>
          <PhonePair screens={showcase.screens} flip={flip} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-x-14 gap-y-10 border-t border-border p-6 sm:p-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:p-12">
        <FlowSteps label={showcase.flowLabel} steps={showcase.steps} />
        <div>
          <h4 className="type-item">Built with</h4>
          <ul className="mt-4 flex flex-wrap gap-2">
            {project.tech.map((tech) => (
              <li key={tech} className="rounded-lg bg-background-tertiary px-2.5 py-1 text-sm font-medium text-text-secondary">{tech}</li>
            ))}
          </ul>
        </div>
        <dl className="grid gap-x-10 gap-y-6 border-t border-border pt-8 md:grid-cols-3 lg:col-span-2">
          {showcase.decisions.map((decision) => (
            <div key={decision.title}>
              <dt className="font-semibold">{decision.title}</dt>
              <dd className="mt-1.5 text-[0.9375rem] leading-relaxed text-text-secondary">{decision.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}

export default function Projects() {
  const featuredIds = showcases.map((showcase) => showcase.projectId);
  const rest = projects.filter((project) => !featuredIds.includes(project.id));

  return (
    <Section
      id="projects"
      heading="What I’ve built"
      intro="First, two Flutter apps I worked on as part of a team: Hunar and FoodLink. The screens are captures of the running apps."
    >
      <div className="space-y-8 lg:space-y-12">
        {showcases.map((showcase, i) => {
          const project = projects.find((item) => item.id === showcase.projectId);
          return project ? <ProjectShowcase key={project.id} showcase={showcase} project={project} flip={i % 2 === 1} /> : null;
        })}
      </div>

      <div className="mt-20 lg:mt-24">
        <Heading as="h3" className="type-sub mb-6">More projects</Heading>
        <ProjectList projects={rest} />
      </div>
    </Section>
  );
}
