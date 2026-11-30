import { Fish } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND } from '../brand';

export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="logo" aria-label={`${BRAND} home`}>
      <span className="logo__mark" aria-hidden="true">
        <Fish size={20} strokeWidth={2.4} />
      </span>
      <span className="logo__word">{BRAND}</span>
    </Link>
  );
}
