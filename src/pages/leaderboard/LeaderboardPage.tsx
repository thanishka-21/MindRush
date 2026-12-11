
import { useEffect, useState } from 'react'
import { Trophy, Medal, Crown, Target, Zap, GraduationCap, Globe } from 'lucide-react'
import { apiRequest } from '../../services/api'

interface LeaderboardUser {
  rank: number
  user_id: number
  username: string
  college: string | null
  total_xp: number
  total_attempts: number
  average_accuracy: number
}

export default function LeaderboardPage() {
  const [users, setUsers] = useState<LeaderboardUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [view, setView] = useState<'global' | 'college'>('global')
  const [collegeId, setCollegeId] = useState<number | null>(null)

  useEffect(() => {
    loadLeaderboard()
  }, [view, collegeId])

  async function loadLeaderboard() {
    try {
      setLoading(true)
      setError('')

      const endpoint =
        view === 'college' && collegeId
          ? `/leaderboard/?college_id=${collegeId}`
          : '/leaderboard/'

      const data = await apiRequest(endpoint)
      setUsers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load leaderboard')
    } finally {
      setLoading(false)
    }
  }

  const podium = users.slice(0, 3)
  const remaining = users.slice(3)

  return (
    <main className="leaderboard-page">
      <section className="leaderboard-header">
        <div>
          <span className="leaderboard-eyebrow">
            <Trophy size={16} /> MINDRUSH RANKINGS
          </span>
          <h1>Leaderboard<span>.</span></h1>
          <p>Every quiz counts. Every point takes you higher.</p>
        </div>
        <div className="leaderboard-header-icon">
          <Trophy size={42} />
        </div>
      </section>

      <section className="leaderboard-controls">
        <button
          className={view === 'global' ? 'active' : ''}
          onClick={() => setView('global')}
        >
          <Globe size={17} /> Global Rankings
        </button>

        <button
          className={view === 'college' ? 'active' : ''}
          onClick={() => setView('college')}
        >
          <GraduationCap size={17} /> College Rankings
        </button>

        {view === 'college' && (
          <input
            type="number"
            min="1"
            placeholder="Enter college ID"
            value={collegeId ?? ''}
            onChange={(e) =>
              setCollegeId(e.target.value ? Number(e.target.value) : null)
            }
          />
        )}
      </section>

      {loading ? (
        <div className="leaderboard-message">Loading rankings...</div>
      ) : error ? (
        <div className="leaderboard-message">{error}</div>
      ) : users.length === 0 ? (
        <div className="leaderboard-message">
          No rankings available yet. Start taking quizzes!
        </div>
      ) : (
        <>
          <section className="leaderboard-podium">
            {podium.map((user) => (
              <article
                key={user.user_id}
                className={`podium-card podium-${user.rank}`}
              >
                <div className="podium-medal">
                  {user.rank === 1 ? (
                    <Crown size={30} />
                  ) : user.rank === 2 ? (
                    <Medal size={27} />
                  ) : (
                    <Trophy size={27} />
                  )}
                </div>

                <span className="podium-rank">#{user.rank}</span>
                <h2>{user.username}</h2>
                <p>{user.college || 'Independent learner'}</p>

                <div className="podium-xp">
                  <Zap size={18} /> {user.total_xp} XP
                </div>
              </article>
            ))}
          </section>

          <section className="leaderboard-stats">
            <div>
              <Trophy size={20} />
              <strong>{users.length}</strong>
              <span>Participants</span>
            </div>
            <div>
              <Target size={20} />
              <strong>
                {users.length
                  ? Math.round(
                      users.reduce((sum, user) => sum + user.average_accuracy, 0) /
                        users.length,
                    )
                  : 0}
                %
              </strong>
              <span>Average accuracy</span>
            </div>
            <div>
              <Zap size={20} />
              <strong>
                {users.reduce((sum, user) => sum + user.total_xp, 0)}
              </strong>
              <span>Total XP earned</span>
            </div>
          </section>

          <section className="leaderboard-table-section">
            <div className="leaderboard-table-heading">
              <div>
                <h2>All Rankings</h2>
                <p>Keep learning. Keep climbing.</p>
              </div>
              <Trophy size={25} />
            </div>

            <div className="leaderboard-table">
              <div className="leaderboard-row leaderboard-table-head">
                <span>RANK</span>
                <span>STUDENT</span>
                <span>COLLEGE</span>
                <span>QUIZZES</span>
                <span>ACCURACY</span>
                <span>XP</span>
              </div>

              {users.map((user) => (
                <div className="leaderboard-row" key={user.user_id}>
                  <span className="rank-number">#{user.rank}</span>
                  <strong>{user.username}</strong>
                  <span>{user.college || '—'}</span>
                  <span>{user.total_attempts}</span>
                  <span>{user.average_accuracy}%</span>
                  <strong className="xp-value">
                    <Zap size={15} /> {user.total_xp}
                  </strong>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  )
}
