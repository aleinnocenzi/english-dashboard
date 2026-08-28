export default function StarsDisplay({ count }) {
  const filled = Math.min(count, 20)
  return (
    <div className="stars">
      {Array.from({ length: filled }, (_, i) => (
        <span key={i} className="star filled">⭐</span>
      ))}
    </div>
  )
}
