interface LoadingOverlayProps {
  isLoading: boolean;
  message: string;
}

export default function LoadingOverlay({ isLoading, message }: LoadingOverlayProps) {
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-40 bg-black bg-opacity-25 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg p-6 flex flex-col items-center space-y-4">
        <div className="animate-spin">
          <i className="fas fa-spinner text-primary text-2xl"></i>
        </div>
        <p className="text-sm text-gray-600">{message}</p>
      </div>
    </div>
  );
}
