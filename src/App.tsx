import ChallengesPage from './pages/challenges/ChallengesPage'
import { Link, Routes, Route, useNavigate } from 'react-router-dom'
import {
  Brain,
  Trophy,
  Zap,
  Users,
  Target,
  Sparkles,
  ArrowRight,
  Moon,
  Sun,
  BookOpen,
  Flame,
  ChartNoAxesCombined,
} from 'lucide-react'

import { useTheme } from './context/ThemeContext'
import './App.css'

import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import QuizzesPage from './pages/quizzes/QuizzesPage'
import QuizPage from './pages/quizzes/QuizPage'
import LeaderboardPage from './pages/leaderboard/LeaderboardPage'
import SettingsPage from './pages/settings/SettingsPage'

function LandingPage() {
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const features = [
    {
      icon: Target,
      title: 'Smart Challenges',
      description: 'Challenge yourself with quizzes from beginner to expert level.',
      color: 'purple',
    },
    {
      icon: Trophy,
      title: 'Compete & Win',
      description: 'Climb leaderboards, earn XP and collect achievements.',
      color: 'pink',
    },
    {
      icon: Users,
      title: 'Play Together',
      description: 'Challenge yourself and compete with other learners.',
      color: 'blue',
    },
    {
      icon: ChartNoAxesCombined,
      title: 'Track Progress',
      description: 'Understand your strengths and watch your knowledge grow.',
      color: 'mint',
    },
  ]

  return (
    <div className="landing-page">
      <nav className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon"><Brain size={25} /></span>
          <span>Mind<span className="brand-highlight">Rush</span></span>
        </Link>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </div>

        <div className="nav-actions">
          <button className="theme-button" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
          </button>

          <button className="login-button" onClick={() => navigate('/login')}>
            Log in
          </button>

          <button className="primary-button nav-join" onClick={() => navigate('/register')}>
            Get started <ArrowRight size={17} />
          </button>
        </div>
      </nav>

      <main>
        <section className="hero-section">
          <div className="hero-content">
            <div className="eyebrow">
              <Sparkles size={15} />
              <span>LEARN. PLAY. LEVEL UP.</span>
            </div>

            <h1>
              Your knowledge.
              <br />
              Your <span className="gradient-text">next level.</span>
            </h1>

            <p className="hero-description">
              Turn learning into an adventure. Take exciting quizzes,
              challenge yourself and become the smartest version of yourself.
            </p>

            <div className="hero-actions">
              <button className="primary-button hero-cta" onClick={() => navigate('/register')}>
                Start your journey <ArrowRight size={19} />
              </button>

              <a href="#features" className="secondary-button">
                Explore features
              </a>
            </div>

            <div className="hero-note">
              <span className="note-icon"><Flame size={17} /></span>
              <span>Every question takes you one step further.</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-glow" />

            <div className="quiz-preview">
              <div className="preview-top">
                <span className="preview-tag">QUICK CHALLENGE</span>
                <span className="preview-xp"><Zap size={15} /> +50 XP</span>
              </div>

              <div className="preview-progress">
                <span>Question 04 / 10</span>
                <span>40%</span>
              </div>

              <div className="progress-track">
                <div className="progress-fill" />
              </div>

              <div className="preview-question">
                <span className="question-emoji">🧠</span>
                <h3>Which language is known for its use in AI and data science?</h3>
              </div>

              <div className="preview-options">
                <div className="preview-option">A. HTML</div>
                <div className="preview-option selected">
                  B. Python <span>✓</span>
                </div>
                <div className="preview-option">C. CSS</div>
                <div className="preview-option">D. SQL</div>
              </div>

              <div className="preview-footer">
                <span>Keep going!</span>
                <span className="preview-streak"><Flame size={16} /> 5 day streak</span>
              </div>
            </div>

            <div className="floating-card xp-card">
              <span className="float-icon yellow"><Zap size={20} /></span>
              <div>
                <strong>+250 XP</strong>
                <small>Knowledge gained</small>
              </div>
            </div>

            <div className="floating-card trophy-card">
              <span className="float-icon pink"><Trophy size={20} /></span>
              <div>
                <strong>Top 10!</strong>
                <small>Keep climbing</small>
              </div>
            </div>
          </div>
        </section>

        <section className="stats-strip">
          <div><strong>01</strong><span>Learn something new</span></div>
          <div><strong>02</strong><span>Challenge your limits</span></div>
          <div><strong>03</strong><span>Earn rewards</span></div>
          <div><strong>04</strong><span>Level up</span></div>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <span className="section-label">WHY MINDRUSH?</span>
            <h2>
              Learning just got <span className="gradient-text">more exciting.</span>
            </h2>
            <p>Everything you need to make every learning moment count.</p>
          </div>

          <div className="features-grid">
            {features.map((feature) => {
              const Icon = feature.icon

              return (
                <article className="feature-card" key={feature.title}>
                  <div className={`feature-icon ${feature.color}`}>
                    <Icon size={25} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              )
            })}
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="how-content">
            <span className="section-label">YOUR JOURNEY STARTS HERE</span>
            <h2>Ready to put your knowledge to the test?</h2>
            <p>Join MindRush and turn your curiosity into achievements.</p>
            <button className="primary-button" onClick={() => navigate('/register')}>
              Join MindRush <ArrowRight size={18} />
            </button>
          </div>

          <div className="how-decoration">
            <BookOpen size={90} />
          </div>
        </section>
      </main>

      <footer className="footer">
        <Link to="/" className="brand">
          <span className="brand-icon"><Brain size={21} /></span>
          <span>Mind<span className="brand-highlight">Rush</span></span>
        </Link>
        <span>Learn more. Achieve more. © 2026 MindRush.</span>
      </footer>
    </div>
  )
}

function PlaceholderPage({ title }: { title: string }) {
  const navigate = useNavigate()

  return (
    <div className="placeholder-page">
      <Brain size={42} />
      <h1>{title}</h1>
      <p>This section is coming up next in MindRush development.</p>
      <button className="primary-button" onClick={() => navigate('/')}>
        Back to home
      </button>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/dashboard" element={<DashboardPage />} />

      <Route path="/quizzes" element={<QuizzesPage />} />
      <Route path="/quiz/:quizId" element={<QuizPage />} />
<Route path="/settings" element={<SettingsPage />} />
      <Route path="/leaderboard" element={<LeaderboardPage />} />
<Route path="/challenges" element={<ChallengesPage />} />
      <Route
        path="*"
        element={<PlaceholderPage title="Page not found" />}
      />
    </Routes>
  )
}
