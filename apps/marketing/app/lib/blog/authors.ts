export interface Author {
  name: string
  jobTitle: string
  /** A profile that confirms who they are, such as LinkedIn. */
  url?: string
  /** A square photo in public/authors/, as "/authors/<id>.jpg". */
  photo?: string
}

/** People who sign or review posts, by the id a post's `author` or `reviewedBy` uses. Unsigned posts are the team's. */
export const AUTHORS: Readonly<Record<string, Author>> = {}
