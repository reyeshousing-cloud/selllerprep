import { isModifiedClick } from '../utils/router.js';

export default function Link({ to, onNavigate, onClick, children, ...rest }) {
  const handleClick = (event) => {
    if (onClick) onClick(event);
    if (event.defaultPrevented || isModifiedClick(event)) return;
    if (rest.target && rest.target !== '_self') return;
    event.preventDefault();
    if (onNavigate) onNavigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
