import { useState } from "react";
import { Link } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRightIcon, LoaderIcon, MailIcon, UserIcon } from "lucide-react";
import { signup } from "../lib/api";
import AuthShell from "../components/AuthShell";
import { Field, FormError, PasswordInput } from "../components/ui/Field";

const SignUpPage = () => {
  const [signupData, setsignupData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const queryClient = useQueryClient();

  const { mutate: signupMutation, isPending, error } = useMutation({
    mutationFn: signup,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["authUser"] }),
  });

  const handleSignUp = (e) => {
    e.preventDefault();
    signupMutation(signupData);
  };

  const pwLength = signupData.password.length;

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join Connectly and start practising with native speakers today. It's free."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-base-content underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSignUp} className="space-y-5">
        <Field label="Full name" icon={UserIcon}>
          {(a11y) => (
            <input
              {...a11y}
              type="text"
              autoComplete="name"
              placeholder="Alex Kim"
              className="input input-bordered w-full pl-10"
              value={signupData.fullName}
              onChange={(e) => setsignupData({ ...signupData, fullName: e.target.value })}
              required
              autoFocus
            />
          )}
        </Field>

        <Field label="Email" icon={MailIcon}>
          {(a11y) => (
            <input
              {...a11y}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="input input-bordered w-full pl-10"
              value={signupData.email}
              onChange={(e) => setsignupData({ ...signupData, email: e.target.value })}
              required
            />
          )}
        </Field>

        <Field label="Password" hint="At least 6 characters.">
          {(a11y) => (
            <>
              <PasswordInput
                {...a11y}
                autoComplete="new-password"
                placeholder="••••••••"
                value={signupData.password}
                onChange={(e) => setsignupData({ ...signupData, password: e.target.value })}
                required
              />
              <div className="mt-2 flex gap-1" aria-hidden="true">
                {[2, 4, 6, 10].map((step) => (
                  <span
                    key={step}
                    className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                      pwLength >= step ? (pwLength >= 6 ? "bg-primary" : "bg-warning") : "bg-base-content/10"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </Field>

        <FormError>{error && (error.response?.data?.message || error.message)}</FormError>

        <label className="flex cursor-pointer items-start gap-3 text-sm text-muted">
          <input type="checkbox" className="checkbox checkbox-sm checkbox-primary mt-0.5 rounded-md" required />
          <span className="leading-5">
            I agree to the <span className="text-base-content">terms of service</span> and{" "}
            <span className="text-base-content">privacy policy</span>.
          </span>
        </label>

        <button className="btn btn-primary btn-lg group w-full" type="submit" disabled={isPending}>
          {isPending ? (
            <>
              <LoaderIcon className="size-4 animate-spin" />
              Creating account…
            </>
          ) : (
            <>
              Create account
              <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
};

export default SignUpPage;
