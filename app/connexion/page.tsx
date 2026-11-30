import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { getUser } from "@/lib/auth";
import { getMembers } from "@/lib/data";

export default async function LoginPage() {
  if (await getUser()) redirect("/");
  return (
    <main className="login">
      <svg className="login-mark" viewBox="0 0 100 64" aria-hidden="true">
        <circle className="fill-a" cx="34" cy="32" r="30" />
        <circle className="fill-b" cx="66" cy="32" r="30" />
        <path className="fill-duo" d="M50 6.6a30 30 0 0 1 0 50.8 30 30 0 0 1 0-50.8z" />
      </svg>
      <h1>Budget à deux</h1>
      <LoginForm members={await getMembers()} />
    </main>
  );
}
