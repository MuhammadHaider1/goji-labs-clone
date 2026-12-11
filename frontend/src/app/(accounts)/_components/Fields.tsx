export function EmailField() {
  return <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>;
}

export function NewPasswordFields() {
  return (
    <>
      <label>New password (8–128 characters)<input name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
      <label>Confirm new password<input name="confirmation" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
    </>
  );
}
