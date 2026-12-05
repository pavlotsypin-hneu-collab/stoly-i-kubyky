export default function Card({ as: Tag = 'section', className = '', children, ...props }) {
  return <Tag className={`rounded-card border border-line-disabled bg-surface p-6 ${className}`} {...props}>{children}</Tag>;
}
