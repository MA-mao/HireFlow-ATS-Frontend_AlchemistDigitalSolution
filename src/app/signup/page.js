"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/layout/AuthShell";
import { Button, Field } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { isEmail } from "@/lib/validation";

const initial = { companyName: "", name: "", email: "", password: "", confirm: "" };

export default function SignupPage() {
  const router = useRouter();
  const toast = useToast();
  const { signup } = useAuth();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const found = {};
    if (values.companyName.trim().length < 2) found.companyName = "Enter your company name.";
    if (values.name.trim().length < 3) found.name = "Enter your full name.";
    if (!isEmail(values.email)) found.email = "Enter a valid work email.";
    if (values.password.length < 8 || !/\d/.test(values.password)) found.password = "Use at least 8 characters with one number.";
    if (values.confirm !== values.password) found.confirm = "Passwords do not match.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      const { confirm, ...payload } = values;
      await signup(payload);
      toast.success("Your company workspace is ready.");
      router.replace("/dashboard");
    } catch (error) {
      toast.error(error.message);
      setLoading(false);
    }
  };

  const input = (key, label, props = {}) => (
    <Field label={label} error={errors[key]}>
      <input className="field" aria-invalid={Boolean(errors[key])} value={values[key]} onChange={(e) => setValues({ ...values, [key]: e.target.value })} {...props} />
    </Field>
  );

  return (
    <AuthShell title="Create your company" subtitle="You will be the admin of this workspace.">
      <form onSubmit={submit} noValidate className="space-y-4">
        {input("companyName", "Company name", { autoComplete: "organization" })}
        {input("name", "Your name", { autoComplete: "name" })}
        {input("email", "Work email", { type: "email", autoComplete: "email" })}
        {input("password", "Password", { type: "password", autoComplete: "new-password" })}
        {input("confirm", "Confirm password", { type: "password", autoComplete: "new-password" })}
        <Button type="submit" loading={loading} className="w-full" size="lg">Create account</Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Already registered? <Link href="/login" className="font-semibold text-brand hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}
