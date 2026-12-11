import Link from "next/link";
import styles from "../accounts.module.css";

export function EmailField() {
  return <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>;
}

export function CurrentPasswordField({ name, label }: { name: "password" | "currentPassword"; label: string }) {
  return (
    <div className={styles.passwordField}>
      <label htmlFor={name}>{label}</label>
      <Link href="/forgot-password">Forgot password?</Link>
      <input id={name} name={name} type="password" autoComplete="current-password" maxLength={128} required />
    </div>
  );
}

export function NewPasswordFields() {
  return (
    <>
      <label>New password (8–128 characters)<input name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
      <label>Confirm new password<input name="confirmation" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
    </>
  );
}
