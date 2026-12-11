
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Trophy,
  Zap,
  CalendarDays,
  Target,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  Clock,
  RefreshCw,
  Flame,
  Award,
  TrendingUp,
  CircleAlert,
} from 'lucide-react'

import { apiRequest } from '../../services/api'
import { useTheme } from '../../context/ThemeContext'

interface Challenge {
  id: number
  code: string
  title: string
  description: string
  frequency: string
  metric: string
  target_value: number
  xp_reward: number
  progress: number
  progress_percentage: number
  is_completed: boolean
  reward_claimed: boolean
  period_start: string
  completed_at?: string | null
}

interface ChallengeHistory {
  id: number
  challenge_id: number
  title: string
  description: string
  frequency: string
  xp_reward: number
  progress: number
  completed: boolean
  reward_claimed: boolean
  period_start: string
  completed_at: string | null
}

interface ChallengeData {
  daily: Challenge[]
  weekly: Challenge[]
  total_challenges: number
  completed_count: number
}

type Tab = 'all' | 'daily' | 'weekly' | 'history'

function ChallengeCard({
  challenge,
}: {
  challenge: Challenge
}) {
  const completed = challenge.is_completed

  return (
    <article className={`mr-challenge-card ${completed ? 'is-completed' : ''}`}>
      <div className="mr-challenge-card-top">
        <div className={`mr-challenge-icon ${completed ? 'success' : ''}`}>
          {completed ? (
            <CheckCircle2 size={23} />
          ) : (
            <Target size={23} />
          )}
        </div>

        <span className={`mr-challenge-badge ${completed ? 'complete' : 'ongoing'}`}>
          {completed ? 'Completed' : 'In progress'}
        </span>
      </div>

      <div className="mr-challenge-card-content">
        <h3>{challenge.title}</h3>
        <p>{challenge.description}</p>
      </div>

      <div className="mr-challenge-progress-info">
        <span>Progress</span>
        <strong>
          {challenge.progress} / {challenge.target_value}
        </strong>
      </div>

      <div
        className="mr-challenge-progress-track"
        role="progressbar"
        aria-valuenow={challenge.progress_percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`mr-challenge-progress-fill ${completed ? 'success' : ''}`}
          style={{
            width: `${Math.min(challenge.progress_percentage, 100)}%`,
          }}
        />
      </div>

      <div className="mr-challenge-footer">
        <span className="mr-challenge-reward">
          <Zap size={16} />
          {challenge.xp_reward} XP
        </span>

        <span className="mr-challenge-percent">
          {challenge.progress_percentage}% complete
        </span>
      </div>

      {completed && (
        <div className="mr-challenge-completion-note">
          <CheckCircle2 size={15} />
          Challenge completed! Reward credited automatically.
        </div>
      )}
    </article>
  )
}

function HistoryItem({
  item,
}: {
  item: ChallengeHistory
}) {
  return (
    <article className="mr-history-item">
      <div className="mr-history-icon">
        <Trophy size={21} />
      </div>

      <div className="mr-history-content">
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <span>
          {item.completed_at
            ? new Date(item.completed_at).toLocaleDateString()
            : 'Completion date unavailable'}
        </span>
      </div>

      <div className="mr-history-reward">
        <Zap size={15} />
        +{item.xp_reward} XP
      </div>
    </article>
  )
}

export default function ChallengesPage() {
  const { theme } = useTheme()

  const [data, setData] = useState<ChallengeData>({
    daily: [],
    weekly: [],
    total_challenges: 0,
    completed_count: 0,
  })

  const [history, setHistory] = useState<ChallengeHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState<Tab>('all')

  const loadChallenges = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const [challengeResponse, historyResponse] = await Promise.all([
        apiRequest('/challenges/'),
        apiRequest('/challenges/history'),
      ])

      setData({
        daily: challengeResponse.daily ?? [],
        weekly: challengeResponse.weekly ?? [],
        total_challenges: challengeResponse.total_challenges ?? 0,
        completed_count: challengeResponse.completed_count ?? 0,
      })

      setHistory(Array.isArray(historyResponse) ? historyResponse : [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load challenges. Please try again.',
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadChallenges()
  }, [loadChallenges])

  const allChallenges = [...data.daily, ...data.weekly]

  const totalXP = history.reduce(
    (sum, item) => sum + item.xp_reward,
    0,
  )

  const completedDaily = data.daily.filter(
    (item) => item.is_completed,
  ).length

  const completedWeekly = data.weekly.filter(
    (item) => item.is_completed,
  ).length

  const displayedChallenges =
    activeTab === 'daily'
      ? data.daily
      : activeTab === 'weekly'
        ? data.weekly
        : allChallenges

  const tabs: { id: Tab; label: string }[] = [
    { id: 'all', label: 'All challenges' },
    { id: 'daily', label: 'Daily' },
    { id: 'weekly', label: 'Weekly' },
    { id: 'history', label: 'History' },
  ]

  return (
    <main
      className={`mr-challenges-page ${
        theme === 'dark' ? 'mr-challenges-dark' : ''
      }`}
    >
      <div className="mr-challenges-container">

        {/* TOP NAVIGATION */}

        <div className="mr-challenges-topbar">
          <Link to="/dashboard" className="mr-challenges-back">
            <ArrowLeft size={18} />
            Dashboard
          </Link>

          <button
            type="button"
            className="mr-refresh-button"
            onClick={() => loadChallenges(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'mr-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {/* HERO */}

        <section className="mr-challenges-hero">
          <div className="mr-challenges-hero-content">
            <span className="mr-challenges-eyebrow">
              <Sparkles size={15} />
              YOUR LEARNING JOURNEY
            </span>

            <h1>Challenges</h1>

            <p>
              Small goals. Consistent progress. Bigger achievements.
            </p>

            <div className="mr-hero-mini-stats">
              <span>
                <Flame size={16} />
                Stay consistent
              </span>

              <span>
                <Trophy size={16} />
                Earn rewards
              </span>
            </div>
          </div>

          <div className="mr-challenges-hero-art">
            <div className="mr-hero-circle">
              <Trophy size={48} />
            </div>
            <Sparkles className="mr-hero-sparkle one" size={22} />
            <Sparkles className="mr-hero-sparkle two" size={17} />
          </div>
        </section>

        {/* SUMMARY */}

        <section className="mr-challenge-stats">
          <div className="mr-challenge-stat-card">
            <div className="mr-stat-icon purple">
              <Target size={22} />
            </div>

            <div>
              <span>Total challenges</span>
              <h2>{data.total_challenges}</h2>
              <small>Available challenges</small>
            </div>
          </div>

          <div className="mr-challenge-stat-card">
            <div className="mr-stat-icon green">
              <CheckCircle2 size={22} />
            </div>

            <div>
              <span>Completed</span>
              <h2>{data.completed_count}</h2>
              <small>Current daily and weekly period</small>
            </div>
          </div>

          <div className="mr-challenge-stat-card">
            <div className="mr-stat-icon orange">
              <Zap size={22} />
            </div>

            <div>
              <span>XP earned</span>
              <h2>{totalXP}</h2>
              <small>From completed challenges in history</small>
            </div>
          </div>
        </section>

        {/* ERROR / LOADING */}

        {loading ? (
          <div className="mr-challenge-state">
            <RefreshCw size={25} className="mr-spin" />
            <h3>Loading challenges...</h3>
            <p>Getting your latest progress.</p>
          </div>
        ) : error ? (
          <div className="mr-challenge-state mr-challenge-error">
            <CircleAlert size={30} />
            <h3>Couldn't load challenges</h3>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => loadChallenges(true)}
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        ) : (
          <>
            {/* TABS */}

            <div className="mr-challenge-tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={activeTab === tab.id ? 'active' : ''}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}

                  {tab.id === 'history' && (
                    <span>{history.length}</span>
                  )}
                </button>
              ))}
            </div>

            {/* CHALLENGES */}

            {activeTab !== 'history' && (
              <>
                {(activeTab === 'all' || activeTab === 'daily') && (
                  <section className="mr-challenge-section">
                    <div className="mr-challenge-section-heading">
                      <div className="mr-section-icon daily">
                        <CalendarDays size={21} />
                      </div>

                      <div>
                        <h2>Daily Challenges</h2>
                        <p>
                          {completedDaily} of {data.daily.length} completed today
                        </p>
                      </div>
                    </div>

                    {data.daily.length > 0 ? (
                      <div className="mr-challenge-grid">
                        {data.daily.map((challenge) => (
                          <ChallengeCard
                            key={challenge.id}
                            challenge={challenge}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="mr-challenge-empty">
                        No daily challenges available.
                      </div>
                    )}
                  </section>
                )}

                {(activeTab === 'all' || activeTab === 'weekly') && (
                  <section className="mr-challenge-section">
                    <div className="mr-challenge-section-heading">
                      <div className="mr-section-icon weekly">
                        <Trophy size={21} />
                      </div>

                      <div>
                        <h2>Weekly Challenges</h2>
                        <p>
                          {completedWeekly} of {data.weekly.length} completed this week
                        </p>
                      </div>
                    </div>

                    {data.weekly.length > 0 ? (
                      <div className="mr-challenge-grid">
                        {data.weekly.map((challenge) => (
                          <ChallengeCard
                            key={challenge.id}
                            challenge={challenge}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="mr-challenge-empty">
                        No weekly challenges available.
                      </div>
                    )}
                  </section>
                )}
              </>
            )}

            {/* HISTORY */}

            {activeTab === 'history' && (
              <section className="mr-challenge-section">
                <div className="mr-challenge-section-heading">
                  <div className="mr-section-icon history">
                    <Award size={21} />
                  </div>

                  <div>
                    <h2>Completed History</h2>
                    <p>Your challenge achievements.</p>
                  </div>
                </div>

                {history.length > 0 ? (
                  <div className="mr-history-list">
                    {history.map((item) => (
                      <HistoryItem key={item.id} item={item} />
                    ))}
                  </div>
                ) : (
                  <div className="mr-challenge-empty history-empty">
                    <Trophy size={35} />
                    <h3>Your achievements start here!</h3>
                    <p>
                      Complete a challenge to see it in your history.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('all')}
                    >
                      Explore challenges
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* FOOTER TIP */}

            <section className="mr-challenge-tip">
              <div>
                <TrendingUp size={23} />
              </div>
              <p>
                <strong>Keep going!</strong>
                Complete quizzes to update your challenge progress and earn XP.
              </p>
            </section>
          </>
        )}
      </div>
    </main>
  )
}
