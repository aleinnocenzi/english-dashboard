export default function StarsInput({ value, onChange }) {
  return (
    <div className="stars-input">
      {[1, 2, 3].map((i) => (
        <button
          key={i}
          type="button"
          className={`star-btn${i <= value ? ' selected' : ''}`}
          onClick={() => onChange(i)}
        >
          ⭐
        </button>
      ))}
    </div>
  )
}
