import StarsDisplay from './StarsDisplay'

export default function RewardsSummary({ stars, rewards }) {
  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">💎 {rewards.gems}</div>
          <div className="stat-label">Gems</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">💜 {rewards.purpleGems}</div>
          <div className="stat-label">Purple gems</div>
        </div>
      </div>

      <div className="stars-row">
        <div className="stars-label">📖 Reading</div>
        <StarsDisplay count={stars.readingStars} />
      </div>
      <div className="stars-row">
        <div className="stars-label">✍️ Writing</div>
        <StarsDisplay count={stars.writingStars} />
      </div>
      <div className="stars-row">
        <div className="stars-label">👂 Listening</div>
        <StarsDisplay count={stars.listeningStars} />
      </div>
      <div className="stars-row">
        <div className="stars-label">⭐ Total</div>
        <StarsDisplay count={stars.totalStars} />
      </div>
    </div>
  )
}
