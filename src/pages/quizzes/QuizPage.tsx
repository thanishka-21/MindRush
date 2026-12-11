
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  CheckCircle2,
  Trophy,
  Zap,
  LoaderCircle,
} from 'lucide-react'
import { apiRequest } from '../../services/api'

type Option = {
  id: number
  option_text: string
}

type Question = {
  id: number
  question_text: string
  question_type: string
  image_url: string | null
  points: number
  options: Option[]
}

type Quiz = {
  id: number
  title: string
  description: string | null
  difficulty: string
  duration_minutes: number
  question_count: number
  questions: Question[]
}

type Result = {
  score: number
  correct_answers: number
  total_questions: number
  accuracy: number
  xp_earned: number
}

export default function QuizPage() {
  const { quizId } = useParams()
  const navigate = useNavigate()

  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadQuiz() {
      try {
        const data = await apiRequest(`/quizzes/${quizId}`)
        setQuiz(data)
        setSecondsLeft(data.duration_minutes * 60)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load quiz')
      } finally {
        setLoading(false)
      }
    }

    loadQuiz()
  }, [quizId])

  async function submitQuiz() {
    if (!quiz || submitting || result) return

    setSubmitting(true)
    setError('')

    try {
      const data = await apiRequest(`/quizzes/${quiz.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          answers: Object.entries(answers).map(([questionId, optionId]) => ({
            question_id: Number(questionId),
            selected_option_id: optionId,
          })),
        }),
      })

      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    if (!quiz || result || submitting) return

    const timer = window.setInterval(() => {
      setSecondsLeft((previous) => Math.max(0, previous - 1))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [quiz, result, submitting])

  useEffect(() => {
    if (secondsLeft === 0 && quiz && !result && !submitting) {
      submitQuiz()
    }
  }, [secondsLeft, quiz, result, submitting])

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remaining = seconds % 60
    return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="quiz-loading">
        <LoaderCircle className="spin-icon" size={32} />
        <p>Preparing your quiz...</p>
      </div>
    )
  }

  if (error && !quiz) {
    return (
      <div className="quiz-loading">
        <p>{error}</p>
        <button onClick={() => navigate('/quizzes')}>Back to quizzes</button>
      </div>
    )
  }

  if (result && quiz) {
    return (
      <div className="quiz-page">
        <div className="quiz-result">
          <div className="result-icon">
            <Trophy size={42} />
          </div>

          <p className="quiz-eyebrow">QUIZ COMPLETED</p>
          <h1>Great work!</h1>
          <p className="result-subtitle">{quiz.title}</p>

          <div className="result-score">
            <span>Your score</span>
            <strong>{result.score}</strong>
            <small>{result.correct_answers} out of {result.total_questions} correct</small>
          </div>

          <div className="result-stats">
            <div>
              <strong>{result.accuracy}%</strong>
              <span>Accuracy</span>
            </div>
            <div>
              <strong>+{result.xp_earned}</strong>
              <span>XP earned</span>
            </div>
          </div>

          <button
            className="quiz-primary-btn"
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard <ArrowRight size={18} />
          </button>

          <button
            className="quiz-secondary-btn"
            onClick={() => navigate('/quizzes')}
          >
            Explore more quizzes
          </button>
        </div>
      </div>
    )
  }

  if (!quiz || quiz.questions.length === 0) {
    return (
      <div className="quiz-loading">
        <p>This quiz has no questions yet.</p>
        <button onClick={() => navigate('/quizzes')}>Back to quizzes</button>
      </div>
    )
  }

  const question = quiz.questions[currentQuestion]
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100

  return (
    <div className="quiz-page">
      <header className="quiz-topbar">
        <button
          className="quiz-back-btn"
          onClick={() => navigate('/quizzes')}
        >
          <ArrowLeft size={19} />
          Exit quiz
        </button>

        <div className="quiz-top-title">{quiz.title}</div>

        <div className="quiz-timer">
          <Clock size={17} />
          {formatTime(secondsLeft)}
        </div>
      </header>

      <main className="quiz-container">
        <div className="quiz-heading">
          <span className="quiz-eyebrow">{quiz.difficulty} LEVEL</span>
          <h1>{quiz.title}</h1>
          <p>{quiz.description}</p>
        </div>

        <div className="quiz-progress-info">
          <span>Question {currentQuestion + 1} of {quiz.questions.length}</span>
          <span>{Math.round(progress)}% completed</span>
        </div>

        <div className="quiz-progress-track">
          <div style={{ width: `${progress}%` }} />
        </div>

        <section className="question-card">
          <div className="question-number">
            QUESTION {String(currentQuestion + 1).padStart(2, '0')}
          </div>

          <h2>{question.question_text}</h2>

          {question.image_url && (
            <img
              className="quiz-question-image"
              src={question.image_url}
              alt="Question illustration"
            />
          )}

          <div className="quiz-options">
            {question.options.map((option, index) => {
              const selected = answers[question.id] === option.id

              return (
                <button
                  key={option.id}
                  className={`quiz-option ${selected ? 'selected' : ''}`}
                  onClick={() =>
                    setAnswers((previous) => ({
                      ...previous,
                      [question.id]: option.id,
                    }))
                  }
                >
                  <span className="option-letter">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span>{option.option_text}</span>
                  {selected && <CheckCircle2 size={19} />}
                </button>
              )
            })}
          </div>
        </section>

        {error && <p className="quiz-error">{error}</p>}

        <div className="quiz-navigation">
          <button
            className="quiz-secondary-btn"
            disabled={currentQuestion === 0}
            onClick={() => setCurrentQuestion((previous) => previous - 1)}
          >
            <ArrowLeft size={18} /> Previous
          </button>

          {currentQuestion < quiz.questions.length - 1 ? (
            <button
              className="quiz-primary-btn"
              onClick={() => setCurrentQuestion((previous) => previous + 1)}
            >
              Next question <ArrowRight size={18} />
            </button>
          ) : (
            <button
              className="quiz-primary-btn"
              onClick={submitQuiz}
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Quiz'}
              {submitting ? <LoaderCircle size={18} /> : <CheckCircle2 size={18} />}
            </button>
          )}
        </div>

        <div className="quiz-question-dots">
          {quiz.questions.map((item, index) => (
            <button
              key={item.id}
              aria-label={`Go to question ${index + 1}`}
              className={`${currentQuestion === index ? 'active' : ''} ${answers[item.id] ? 'answered' : ''}`}
              onClick={() => setCurrentQuestion(index)}
            />
          ))}
        </div>

        <p className="quiz-answered-count">
          <Zap size={15} />
          {Object.keys(answers).length} of {quiz.questions.length} answered
        </p>
      </main>
    </div>
  )
}
