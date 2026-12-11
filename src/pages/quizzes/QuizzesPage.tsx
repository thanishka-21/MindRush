
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Clock, ArrowRight, Code2,
  Database, Brain, LoaderCircle, RefreshCw
} from 'lucide-react'
import { apiRequest } from '../../services/api'

type Quiz = {
  id: number
  title: string
  description: string | null
  difficulty: string
  duration_minutes: number
  category: string | null
  question_count: number
}

export default function QuizzesPage() {
  const navigate = useNavigate()

  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [search, setSearch] = useState('')
  const [difficulty, setDifficulty] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadQuizzes() {
    setLoading(true)
    setError('')

    try {
      const data = await apiRequest('/quizzes/')
      setQuizzes(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load quizzes')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadQuizzes()
  }, [])

  const filteredQuizzes = quizzes.filter((quiz) => {
    const matchesSearch =
      quiz.title.toLowerCase().includes(search.toLowerCase()) ||
      (quiz.category || '').toLowerCase().includes(search.toLowerCase())

    const matchesDifficulty =
      difficulty === 'All' ||
      quiz.difficulty.toLowerCase() === difficulty.toLowerCase()

    return matchesSearch && matchesDifficulty
  })

  return (
    <div className="explore-page">
      <div className="explore-header">
        <div>
          <span className="explore-eyebrow">LEARN • PRACTICE • LEVEL UP</span>
          <h1>Explore Quizzes</h1>
          <p>Find your next challenge and earn XP while learning.</p>
        </div>
        <div className="explore-count">
          {quizzes.length} quizzes available
        </div>
      </div>

      <div className="explore-controls">
        <div className="explore-search">
          <Search size={19} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search quizzes..."
          />
        </div>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
        >
          <option>All</option>
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
          <option>Expert</option>
        </select>
      </div>

      {loading ? (
        <div className="explore-message">
          <LoaderCircle className="explore-spinner" size={30} />
          <p>Loading quizzes...</p>
        </div>
      ) : error ? (
        <div className="explore-message">
          <p>{error}</p>
          <button onClick={loadQuizzes}>
            <RefreshCw size={17} /> Try again
          </button>
        </div>
      ) : filteredQuizzes.length === 0 ? (
        <div className="explore-message">
          <Code2 size={35} />
          <h3>No quizzes found</h3>
          <p>
            {quizzes.length === 0
              ? 'No published quizzes are available yet.'
              : 'Try changing your search or difficulty filter.'}
          </p>
        </div>
      ) : (
        <div className="explore-grid">
          {filteredQuizzes.map((quiz) => (
            <article className="explore-quiz-card" key={quiz.id}>
              <div className="explore-card-top">
                <div className="explore-card-icon">
                  {quiz.category?.toLowerCase().includes('database')
                    ? <Database size={23} />
                    : quiz.category?.toLowerCase().includes('aptitude')
                      ? <Brain size={23} />
                      : <Code2 size={23} />}
                </div>
                <span className="explore-difficulty">
                  {quiz.difficulty}
                </span>
              </div>

              <p className="explore-category">
                {quiz.category || 'General'}
              </p>

              <h2>{quiz.title}</h2>
              <p className="explore-description">
                {quiz.description || 'Test your knowledge and earn XP.'}
              </p>

              <div className="explore-card-meta">
                <span><Clock size={16} /> {quiz.duration_minutes} min</span>
                <span>{quiz.question_count} questions</span>
              </div>

              <button
                className="explore-start-btn"
                onClick={() => navigate(`/quiz/${quiz.id}`)}
              >
                Start Quiz <ArrowRight size={18} />
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
