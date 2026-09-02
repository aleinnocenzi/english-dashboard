export default function StarsDisplay({ count }) {
  const filled = Math.min(Math.round(count), 25)
  return (
    <div className="stars">
      {Array.from({ length: filled }, (_, i) => (
        <span key={i} className="star filled">⭐</span>
      ))}
      <span className="stars-count">({Math.round(count * 10) / 10})</span>
    </div>
  )
}
