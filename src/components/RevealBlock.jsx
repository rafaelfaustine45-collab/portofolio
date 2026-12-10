import { useReveal } from '../hooks/useReveal';

export default function RevealBlock({
  children,
  className = '',
  delay = 0,
  variant = 'block',
  as: Tag = 'div',
  ...rest
}) {
  const [ref, visible] = useReveal();

  return (
    <Tag
      ref={ref}
      className={`mc-reveal mc-reveal-${variant}${visible ? ' is-visible' : ''}${
        className ? ` ${className}` : ''
      }`}
      style={delay ? { transitionDelay: `${visible ? delay : 0}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
