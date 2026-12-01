const adminEmails = new Set([
  "techalfaadmin@gmail.com",
  "lekh@gmail.com",
]);

export function isAdminEmail(email) {
  return typeof email === "string" && adminEmails.has(email.trim().toLowerCase());
}

export function hasAdminAccess({ email, emailVerified, adminClaim }) {
  return isAdminEmail(email) || (emailVerified === true && adminClaim === true);
}
