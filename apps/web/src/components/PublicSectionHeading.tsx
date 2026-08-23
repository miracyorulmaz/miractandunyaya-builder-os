import type { ReactNode } from "react";

interface PublicSectionHeadingProps {
  index: string;
  eyebrow: string;
  title: ReactNode;
  description?: string;
}

export function PublicSectionHeading({ index, eyebrow, title, description }: PublicSectionHeadingProps) {
  return (
    <header className="public-section-heading">
      <div className="public-section-heading__index" aria-hidden="true">[{index}]</div>
      <div>
        <p className="public-kicker">{eyebrow}</p>
        <h2>{title}</h2>
        {description ? <p className="public-section-heading__description">{description}</p> : null}
      </div>
    </header>
  );
}

