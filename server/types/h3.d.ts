declare module 'h3' {
  interface H3EventContext {
    /** Kept by requireUserId() once the request's session is looked up. */
    userId?: string
  }
}

export {}
