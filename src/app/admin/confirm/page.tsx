import Link from "next/link";
import { ActionForm } from "../action-form";
import { confirmSignIn } from "../actions";

/**
 * Where the emailed link lands. It takes a button press to sign in, because some
 * mail apps open links to scan them, which would use up a one-time link.
 */
export default async function ConfirmPage({ searchParams }: PageProps<"/admin/confirm">) {
  const { token_hash: token } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 pt-16 sm:px-6">
      <h1 className="text-3xl font-semibold">Finish signing in</h1>
      {typeof token === "string" ? (
        <ActionForm action={confirmSignIn} submit="Sign in" className="mt-4">
          <input type="hidden" name="token" value={token} />
        </ActionForm>
      ) : (
        <p className="mt-4">This link is incomplete.</p>
      )}
      <Link href="/admin" className="text-primary mt-6 inline-block text-sm underline">
        Ask for a new link
      </Link>
    </div>
  );
}
