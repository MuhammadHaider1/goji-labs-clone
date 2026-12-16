"use client";

import Link from "next/link";
import { useState, type ComponentProps, type ReactNode } from "react";
import formStyles from "@/components/forms/SplitFormPage.module.css";
import styles from "../accounts.module.css";

type FieldProps = ComponentProps<"input"> & { name: string; label: string; trailing?: ReactNode; children?: ReactNode };

export function AccountField({ name, label, trailing, children, ...input }: FieldProps) {
  return (
    <div className={formStyles.field}>
      <div className={styles.fieldHeading}>
        <label htmlFor={name}>{label}</label>
        {children}
      </div>
      <div className={`${formStyles.control}${trailing ? ` ${styles.controlWithAction}` : ""}`}>
        <input {...input} id={name} name={name} required />
        {trailing}
      </div>
    </div>
  );
}

export function EmailField() {
  return <AccountField label="Email address" name="email" type="email" autoComplete="email" maxLength={254} />;
}

type PasswordFieldProps = Omit<ComponentProps<"input">, "type"> & { name: string; label: string; children?: ReactNode };

export function PasswordField({ name, label, children, ...input }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <AccountField
      {...input}
      label={label}
      name={name}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          className={styles.togglePassword}
          onClick={() => setVisible((shown) => !shown)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          title={visible ? "Hide password" : "Show password"}
        >
          <EyeIcon crossed={visible} />
        </button>
      }
    >
      {children}
    </AccountField>
  );
}

function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3.2" />
      {crossed && <path d="M4 20 20 4" />}
    </svg>
  );
}

export function CurrentPasswordField({ name, label }: { name: "password" | "currentPassword"; label: string }) {
  return (
    <PasswordField label={label} name={name} autoComplete="current-password" maxLength={128}>
      <Link href="/forgot-password">Forgot password?</Link>
    </PasswordField>
  );
}

export function NewPasswordFields() {
  return (
    <>
      <PasswordField label="New password (8–128 characters)" name="newPassword" autoComplete="new-password" minLength={8} maxLength={128} />
      <PasswordField label="Confirm new password" name="confirmation" autoComplete="new-password" minLength={8} maxLength={128} />
    </>
  );
}
