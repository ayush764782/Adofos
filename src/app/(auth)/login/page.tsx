import { signIn } from '@/lib/supabase/actions';

export default async function LoginPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const message = searchParams?.message as string | undefined;
  const success = searchParams?.success as string | undefined;

  const handleSignIn = async (formData: FormData) => {
    'use server';
    const res = await signIn(formData);
    if (res?.error) {
      const { redirect } = await import('next/navigation');
      redirect(`/login?message=${encodeURIComponent(res.error)}`);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-0 p-4">
      <div className="w-full max-w-md rounded-lg bg-surface-1 p-8 shadow-xl border border-gray-800">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
          <p className="text-gray-400">Sign in to your account</p>
        </div>

        <form action={handleSignIn} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              className="w-full rounded-md border border-gray-700 bg-surface-0 px-4 py-3 text-white placeholder-gray-500 focus:border-brand-labs focus:outline-none focus:ring-1 focus:ring-brand-labs"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className="w-full rounded-md border border-gray-700 bg-surface-0 px-4 py-3 text-white placeholder-gray-500 focus:border-brand-labs focus:outline-none focus:ring-1 focus:ring-brand-labs"
            />
          </div>

          {message && (
            <div className="rounded-md bg-red-500/10 p-4 text-sm text-red-500 border border-red-500/20">
              {message}
            </div>
          )}

          {success && (
            <div className="rounded-md bg-green-500/10 p-4 text-sm text-green-500 border border-green-500/20">
              {success}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-md bg-brand-labs px-4 py-3 text-white font-medium hover:bg-brand-labs/90 focus:outline-none focus:ring-2 focus:ring-brand-labs focus:ring-offset-2 focus:ring-offset-surface-1 transition-colors"
          >
            Sign In
          </button>
        </form>


      </div>
    </div>
  );
}
