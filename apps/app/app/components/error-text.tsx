/** An error message; a second line is the backend's own English, added by `useServerMessage`. */
export function ErrorText({ children }: { children: string }) {
  const [message, ...english] = children.split("\n")
  if (english.length === 0) return message
  return (
    <>
      <span className="block">{message}</span>
      <span className="block wrap-break-word">
        <bdi lang="en" dir="ltr">
          {english.join(" ")}
        </bdi>
      </span>
    </>
  )
}
