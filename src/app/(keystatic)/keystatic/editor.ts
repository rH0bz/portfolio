/** The editor runs in dev (local files) and, in production, only once the GitHub App is set up. */
export const editorEnabled =
  process.env.NODE_ENV !== 'production' ||
  Boolean(process.env.KEYSTATIC_GITHUB_CLIENT_ID && process.env.KEYSTATIC_SECRET && process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG);
