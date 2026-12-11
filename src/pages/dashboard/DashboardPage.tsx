
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Zap,
  Trophy,
  BookOpen,
  Users,
  Target,
  Flame,
  Star,
  Moon,
  Sun,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import { apiRequest } from '../../services/api'
import { useTheme } from '../../context/ThemeContext'

type Activity = {
  attempt_id: number
  quiz_title: string
  score: number
  accuracy: number
  correct_answers: number
  total_questions: number
  completed_at: string | null
}

type Student = {
  id?: number
  name?: string
  full_name?: string
  username?: string
  email?: string
  total_xp?: number
  current_streak?: number
  quizzes_played?: number
  level?: number
  recent_activity?: Activity[]
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()

  const [student, setStudent] = useState<Student | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStudent() {
      try {
        const data = await apiRequest('/auth/me')
        setStudent(data)
      } catch (error) {
        console.error('Dashboard loading failed:', error)
        localStorage.removeItem('mindrush_token')
        navigate('/login')
      } finally {
        setLoading(false)
      }
    }

    loadStudent()
  }, [navigate])

  function logout() {
    localStorage.removeItem('mindrush_token')
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        Preparing your MindRush space...
      </div>
    )
  }

  const displayName =
    student?.full_name ||
    student?.name ||
    student?.username ||
    'Student'

  const totalXP = student?.total_xp ?? 0
  const streak = student?.current_streak ?? 0
  const level =
    student?.level ??
    Math.max(1, Math.floor(totalXP / 100) + 1)
  const quizzesPlayed = student?.quizzes_played ?? 0
  const recentActivity = student?.recent_activity ?? []

  return (
    <div className="dashboard-layout">

      {/* TOP NAVIGATION */}
      <header className="mr-navbar">
        <Link to="/dashboard" className="mr-brand">
          <span className="mr-brand-icon">
            <Zap size={22} />
          </span>
          <span>
            mindrush<span className="mr-brand-dot">.</span>
          </span>
        </Link>

        <nav className="mr-nav-links">
          <Link to="/dashboard" className="mr-nav-link active">
            Home
          </Link>

          <Link to="/quizzes" className="mr-nav-link">
            Quizzes
          </Link>

          <Link to="/leaderboard" className="mr-nav-link">
            Leaderboard
          </Link>

          <Link to="/challenges" className="mr-nav-link">
            Challenges
          </Link>

          <Link to="/settings" className="mr-nav-link">
            Settings
          </Link>
        </nav>

        <div className="mr-nav-actions">
          <button
            className="mr-icon-button"
            aria-label="Toggle theme"
            onClick={toggleTheme}
          >
            {theme === 'light' ? (
              <Moon size={19} />
            ) : (
              <Sun size={19} />
            )}
          </button>

          <div className="mr-user-menu">
            <div className="mr-avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>

            <span className="mr-user-name">
              {displayName}
            </span>

            <button className="mr-logout" onClick={logout}>
              Log out
            </button>
          </div>
        </div>
      </header>

      {/* DASHBOARD CONTENT */}
      <main className="dashboard-main">

        {/* WELCOME */}
        <section className="dashboard-welcome">
          <div>
            <span className="welcome-tag">
              <Sparkles size={15} />
              YOUR LEARNING JOURNEY
            </span>

            <h1>Hey, {displayName}! 👋</h1>

            <p>
              Ready to challenge yourself and learn something new today?
            </p>
          </div>

          <div className="welcome-art">
            <Zap size={62} />
          </div>
        </section>

        {/* LIVE DASHBOARD STATS */}
        <section className="dashboard-stats">

          <div className="dash-stat-card">
            <span className="stat-icon purple">
              <Zap />
            </span>
            <p>Total XP</p>
            <h2>
              {totalXP.toLocaleString()} <small>XP</small>
            </h2>
            <span>Your earned experience points</span>
          </div>

          <div className="dash-stat-card">
            <span className="stat-icon orange">
              <Flame />
            </span>
            <p>Daily Streak</p>
            <h2>
              {streak} <small>days</small>
            </h2>
            <span>Keep your learning streak alive</span>
          </div>

          <div className="dash-stat-card">
            <span className="stat-icon yellow">
              <Trophy />
            </span>
            <p>Current Level</p>
            <h2>{level}</h2>
            <span>Keep earning XP to level up</span>
          </div>

          <div className="dash-stat-card">
            <span className="stat-icon pink">
              <Star />
            </span>
            <p>Quizzes Played</p>
            <h2>{quizzesPlayed}</h2>
            <span>Your completed quiz attempts</span>
          </div>

        </section>

        {/* DASHBOARD PANELS */}
        <section className="dashboard-content-grid">

          {/* EXPLORE QUIZZES */}
          <div className="dashboard-panel daily-panel">
            <div className="panel-heading">
              <div>
                <span className="panel-eyebrow">
                  YOUR NEXT ADVENTURE
                </span>
                <h2>Ready, set, quiz!</h2>
              </div>

              <span className="panel-icon">
                <Target />
              </span>
            </div>

            <p>
              Explore topics, test your knowledge and earn XP
              with every correct answer.
            </p>

            <button
              className="dashboard-primary-btn"
              onClick={() => navigate('/quizzes')}
            >
              Explore quizzes <ArrowRight size={18} />
            </button>
          </div>

          {/* LEARNING PROGRESS */}
          <div className="dashboard-panel progress-panel">
            <div className="panel-heading">
              <div>
                <span className="panel-eyebrow">
                  YOUR PROGRESS
                </span>
                <h2>Learning journey</h2>
              </div>

              <BookOpen size={23} />
            </div>

            <div className="progress-empty">
              <div className="progress-circle">
                <Star size={26} />
              </div>

              <strong>
                {quizzesPlayed > 0
                  ? 'Great progress!'
                  : 'Your story starts now!'}
              </strong>

              <span>
                {quizzesPlayed > 0
                  ? `You have completed ${quizzesPlayed} quiz attempts and earned ${totalXP} XP.`
                  : 'Complete your first quiz to see your progress here.'}
              </span>
            </div>
          </div>

          {/* UPGRADED RECENT ACTIVITY */}
          <div className="dashboard-panel activity-panel">
            <div className="panel-heading">
              <div>
                <span className="panel-eyebrow">
                  RECENT ACTIVITY
                </span>
                <h2>Your quiz history</h2>
              </div>

              <span className="panel-icon">
                <BookOpen />
              </span>
            </div>

            {recentActivity.length > 0 ? (
              <div className="recent-activity-list">
                {recentActivity.map((activity, index) => (
                  <div
                    className="recent-activity-item"
                    key={activity.attempt_id}
                  >
                    <div className="activity-main">
                      <div className="activity-title-row">
                        <span className="activity-number">
                          {index + 1}
                        </span>

                        <strong>{activity.quiz_title}</strong>
                      </div>

                      <div className="activity-details">
                        <span>
                          {activity.correct_answers}/{activity.total_questions} correct
                        </span>

                        <span className="activity-dot">•</span>

                        <span>
                          {activity.accuracy}% accuracy
                        </span>
                      </div>

                      {activity.completed_at && (
                        <span className="activity-date">
                          {new Date(activity.completed_at).toLocaleString([], {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                      )}
                    </div>

                    <div className="activity-score">
                      <Zap size={15} />
                      +{activity.score} XP
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-activity">
                <BookOpen size={28} />
                <span>No quizzes completed yet.</span>
              </div>
            )}
          </div>

          {/* LEADERBOARD */}
          <div className="dashboard-panel leaderboard-panel">
            <div className="panel-heading">
              <div>
                <span className="panel-eyebrow">
                  COMPETE & GROW
                </span>
                <h2>Leaderboard</h2>
              </div>

              <Trophy size={23} />
            </div>

            <div className="empty-activity">
              <Users size={28} />
              <span>
                Explore the leaderboard and see how you rank.
              </span>
            </div>

            <button
              className="dashboard-primary-btn"
              onClick={() => navigate('/leaderboard')}
            >
              View leaderboard <ArrowRight size={18} />
            </button>
          </div>

        </section>

        <footer className="dashboard-footer">
          Made for curious minds <span>♥</span> MindRush
        </footer>

      </main>
    </div>
  )
}
