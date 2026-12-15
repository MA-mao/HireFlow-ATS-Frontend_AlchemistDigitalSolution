"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";

export default function TrackForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const submit = (event) => {
    event.preventDefault();
    const id = value.trim();
    if (!id) return setError("Enter your application ID.");
    router.push(`/track/${encodeURIComponent(id)}`);
  };

  return (
    <form onSubmit={submit} className="max-w-md" noValidate>
      <div className="flex gap-2">
        <input className="field" aria-label="Application ID" aria-invalid={Boolean(error)} placeholder="For example HF-1005" value={value} onChange={(e) => { setValue(e.target.value); setError(""); }} />
        <Button type="submit">Track</Button>
      </div>
      {error && <p role="alert" className="mt-1 text-sm text-danger">{error}</p>}
    </form>
  );
}
