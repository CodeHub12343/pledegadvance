/**
 * Whether registering grants investor eligibility without an administrator.
 *
 * Normally `/api/investor/interest` refuses an account whose `verification` is
 * not 'verified', and an administrator grants that from /admin/investors after
 * looking at who the person is. That check is the only control on who can
 * commit capital on this platform.
 *
 * With this flag on, registering sets 'verified' directly. It is a deliberate,
 * temporary convenience for development and demonstration — it does not make
 * verification unnecessary, it skips it.
 *
 * The default is off. A deployment that forgets to set it keeps the check,
 * which is the failure that costs nothing; the reverse would let anyone who
 * can type an email address commit capital.
 *
 * Audit entries record when an account was verified this way, so an
 * administrator reading the log can tell a flag from a person. Turning the
 * flag off later does not revoke anything already granted — accounts verified
 * while it was on stay verified until an administrator changes them.
 *
 * NEXT_PUBLIC_ because the registration screen reads it too: the success card
 * must not tell somebody their identity check is pending when it is not.
 */
export const autoVerifyOnSignup = process.env.NEXT_PUBLIC_AUTO_VERIFY_SIGNUP === 'true';
