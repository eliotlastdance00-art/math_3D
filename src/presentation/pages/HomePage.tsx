import { useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { CubeCut } from '../atoms/CubeCut';
import { ToolPicture } from '../atoms/ToolPicture';
import { loadTool, TOOLS, type Tool } from '../navigation/tools';
import { SiteHeader } from '../organisms/SiteHeader';
import { HEXAGON } from '../scene/cubePicture';

/** The start page: one surprising cut to begin with, and the six tools, each with what it does. */
export function HomePage() {
  const { m } = useI18n();
  const h = m.home;
  const [last] = useState(() => loadTool(() => window.localStorage));
  const questions: Record<Tool, string> = {
    kesik: m.heading,
    matrisa: m.matrix.heading,
    funksiya: m.surface.heading,
    yzygiderlik: m.sequence.heading,
    ahtimallyk: m.chance.heading,
    aylanma: m.round.heading,
  };

  return (
    <div className="home start-page">
      <div className="stage">
        <SiteHeader tool={null} />
        <figure className="hero">
          <CubeCut cut={HEXAGON} size={320} />
          <figcaption>
            {h.heroCaption} <a href="#kesik">{h.tryIt(m.tools.kesik)}</a>
          </figcaption>
        </figure>
      </div>
      <main>
        <h1>{h.heading}</h1>
        <p className="intro">{h.intro}</p>
        <ul className="tool-list">
          {TOOLS.map((tool) => (
            <li key={tool} className="tool-entry">
              <ToolPicture tool={tool} />
              <div>
                <h2>
                  <a href={`#${tool}`}>{m.tools[tool]}</a>
                </h2>
                <p className="question">{questions[tool]}</p>
                <p>{h.about[tool]}</p>
                {tool === last && <p className="last">{h.last}</p>}
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
