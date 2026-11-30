// The __Host- prefix makes browsers refuse the cookie unless it is Secure,
// bound to this exact host and set for the whole site.
export const SESSION_COOKIE =
  process.env.NODE_ENV === "production" ? "__Host-session" : "session";
