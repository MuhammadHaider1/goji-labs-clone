import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import formStyles from "@/components/forms/SplitFormPage.module.css";
import styles from "../accounts.module.css";

type FieldProps = ComponentProps<"input"> & { name: string; label: string; children?: ReactNode };

export function AccountField({ name, label, children, ...input }: FieldProps) {
  return (
    <div className={formStyles.field}>
      <div className={styles.fieldHeading}>
        <label htmlFor={name}>{label}</label>
        {children}
      </div>
      <div className={formStyles.control}><input {...input} id={name} name={name} required /></div>
    </div>
  );
}

export function EmailField() {
  return <AccountField label="Email address" name="email" type="email" autoComplete="email" maxLength={254} />;
}

export function CurrentPasswordField({ name, label }: { name: "password" | "currentPassword"; label: string }) {
  return (
    <AccountField label={label} name={name} type="password" autoComplete="current-password" maxLength={128}>
      <Link href="/forgot-password">Forgot password?</Link>
    </AccountField>
  );
}

export function NewPasswordFields() {
  return (
    <>
      <AccountField label="New password (8–128 characters)" name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} />
      <AccountField label="Confirm new password" name="confirmation" type="password" autoComplete="new-password" minLength={8} maxLength={128} />
    </>
  );
}
