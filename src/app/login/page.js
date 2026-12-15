"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/layout/AuthShell";
import { Button, Field } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { USE_MOCK } from "@/services/api";
import { isEmail } from "@/lib/validation";

const DEMO = ["admin", "recruiter", "interviewer"];

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  const { user, login } = useAuth();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  const signIn = async (credentials) => {
    setLoading(true);
    try {
      const account = await login(credentials);
      toast.success(`Signed in as ${account.name}.`);
    } catch (error) {
      toast.error(error.message);
      setLoading(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    const found = {};
    if (!isEmail(values.email)) found.email = "Enter your work email.";
    if (!values.password) found.password = "Enter your password.";
    setErrors(found);
    if (!Object.keys(found).length) signIn(values);
  };

  const bind = (key) => ({
    className: "field",
    value: values[key],
    "aria-invalid": Boolean(errors[key]),
    onChange: (e) => setValues({ ...values, [key]: e.target.value }),
  });

  return (
    <AuthShell title="Sign in" subtitle="Open your hiring workspace.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Email" error={errors.email}><input {...bind("email")} type="email" autoComplete="email" /></Field>
        <Field label="Password" error={errors.password}><input {...bind("password")} type="password" autoComplete="current-password" /></Field>
        <Button type="submit" loading={loading} className="w-full" size="lg">Sign in</Button>
      </form>

      {USE_MOCK && (
        <div className="mt-6 rounded-xl border border-line bg-surface p-4">
          <p className="mb-2 text-sm font-semibold">Demo accounts</p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO.map((role) => (
              <Button key={role} variant="secondary" size="sm" disabled={loading} className="capitalize" onClick={() => signIn({ email: `${role}@northwind.test`, password: "demo1234" })}>
                {role}
              </Button>
            ))}
          </div>
        </div>
      )}

      <p className="mt-6 text-sm text-muted">
        New company? <Link href="/signup" className="font-semibold text-brand hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}
