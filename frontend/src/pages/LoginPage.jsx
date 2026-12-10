import { useState } from "react";
import { Link } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRightIcon, LoaderIcon, MailIcon } from "lucide-react";
import { login } from "../lib/api";
import AuthShell from "../components/AuthShell";
import { Field, FormError, PasswordInput } from "../components/ui/Field";

const LoginPage = () => {
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const queryClient = useQueryClient();

  const { mutate: loginMutation, isPending, error } = useMutation({
    mutationFn: login,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["authUser"] }),
  });

  const handleLogin = (e) => {
    e.preventDefault();
    loginMutation(loginData);
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to pick up where you left off with your language partners."
      footer={
        <>
          New to Connectly?{" "}
          <Link to="/signup" className="font-medium text-base-content underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleLogin} className="space-y-5">
        <Field label="Email" icon={MailIcon}>
          {(a11y) => (
            <input
              {...a11y}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="input input-bordered w-full pl-10"
              value={loginData.email}
              onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
              required
              autoFocus
            />
          )}
        </Field>

        <Field label="Password">
          {(a11y) => (
            <PasswordInput
              {...a11y}
              autoComplete="current-password"
              placeholder="••••••••"
              value={loginData.password}
              onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
              required
            />
          )}
        </Field>

        <FormError>{error && (error.response?.data?.message || error.message)}</FormError>

        <button className="btn btn-primary btn-lg group w-full" type="submit" disabled={isPending}>
          {isPending ? (
            <>
              <LoaderIcon className="size-4 animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
};

export default LoginPage;
