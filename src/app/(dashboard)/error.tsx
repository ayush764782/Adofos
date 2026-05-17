'use client'

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex h-screen items-center justify-center bg-surface-0 text-white">
      <div className="text-center p-8 bg-surface-1 rounded-lg border border-gray-800">
        <h2 className="text-xl font-bold mb-4 text-red-500">Something went wrong!</h2>
        <p className="mb-4 font-mono text-sm text-gray-400">{error.message}</p>
        <button
          onClick={() => reset()}
          className="bg-white text-black px-4 py-2 rounded-md hover:bg-gray-200"
        >
          Try again
        </button>
      </div>
    </div>
  )
}
