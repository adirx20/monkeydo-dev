import './Loader.css';

interface LoaderProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Loader = ({ label, size = 'md' }: LoaderProps) => {
  return (
    <div className={`loader loader--${size}`} role="status" aria-live="polite">
      <span className="loader__spinner anim-spin" aria-hidden="true" />
      {label ? <span className="loader__label">{label}</span> : null}
    </div>
  );
};
