"use client";

import { useState } from "react";

export function CopyEmailButton({ email }: { email: string }) {
  const [label, setLabel] = useState("Copy Email Address");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Email copied ✓");
    } catch {
      setLabel("Select the email address above to copy");
    }
  }

  return (
    <button className="link" id="copy-email" type="button" onClick={copyEmail}>
      {label}
    </button>
  );
}
