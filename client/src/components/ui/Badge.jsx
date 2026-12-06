const variants = {
  pending:    'bg-yellow-100 text-yellow-800',
  accepted:   'bg-blue-100 text-blue-800',
  preparing:  'bg-orange-100 text-orange-800',
  ready:      'bg-green-100 text-green-800',
  completed:  'bg-gray-100 text-gray-700',
  cancelled:  'bg-red-100 text-red-800',
  confirmed:  'bg-green-100 text-green-800',
  available:  'bg-green-100 text-green-800',
  occupied:   'bg-red-100 text-red-800',
  reserved:   'bg-blue-100 text-blue-800',
  cleaning:   'bg-purple-100 text-purple-800',
  unavailable:'bg-gray-100 text-gray-700',
  paid:       'bg-green-100 text-green-800',
  unpaid:     'bg-red-100 text-red-800',
  checked_in: 'bg-blue-100 text-blue-800',
  rejected:   'bg-red-100 text-red-800',
  no_show:    'bg-orange-100 text-orange-800',
  default:    'bg-gray-100 text-gray-700',
};

export default function Badge({ status, label, className = '' }) {
  const key = status?.toLowerCase().replace(/ /g, '_') || 'default';
  const style = variants[key] || variants.default;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${style} ${className}`}>
      {label || status?.replace(/_/g, ' ')}
    </span>
  );
}
