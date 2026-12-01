import { ArrowLeftIcon } from './Icons';

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} className="back-link">
      <ArrowLeftIcon />
      {label}
    </a>
  );
}
