export default function Profile() {
  const reset = () => {
    localStorage.clear()
    location.reload()
  }
  return (
    <div className="space-y-4 p-4">
      <h1 className="text-2xl font-bold">Profile</h1>
      <button onClick={reset} className="rounded-full bg-panel px-4 py-2">Reset demo</button>
    </div>
  )
}
