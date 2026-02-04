interface EmptyProps {
  title: string;
  message: string;
}

export function Empty({ title, message }: EmptyProps) {
  return (
    <div className="text-center py-12 px-4">
      <div className="text-gray-400 text-4xl mb-3">&#x2205;</div>
      <h3 className="text-lg font-medium text-gray-700 mb-1">{title}</h3>
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  );
}
