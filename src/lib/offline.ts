// Server-only flags. Only the booleans cross the client boundary.
export const offline = process.env.COREFLOW_OFFLINE === '1'
export const googleEnabled = !offline && Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
)
