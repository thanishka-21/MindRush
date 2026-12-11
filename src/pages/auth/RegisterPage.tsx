
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Brain, User, Mail, Lock, ArrowRight } from 'lucide-react'
import { apiRequest } from '../../services/api'

type College = {
  id: number
  name: string
  city?: string
}

export default function RegisterPage() {
  const navigate = useNavigate()

  const [colleges, setColleges] = useState<College[]>([])
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [collegeId, setCollegeId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    apiRequest('/colleges/')
      .then(data => setColleges(data))
      .catch(() => setError('Could not load colleges. Check your backend.'))
  }, [])

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name,
          username,
          email,
          password,
          college_id: Number(collegeId),
        }),
      })

      navigate('/login')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <Link to="/" className="brand auth-brand">
        <span className="brand-icon"><Brain size={24} /></span>
        <span>Mind<span className="brand-highlight">Rush</span></span>
      </Link>

      <div className="auth-card">
        <div className="auth-icon"><User size={30} /></div>
        <h1>Create account</h1>
        <p className="auth-subtitle">Your learning adventure starts here.</p>

        <form onSubmit={handleRegister}>
          <label>Full name</label>
          <div className="auth-input">
            <User size={18} />
            <input value={name} onChange={e => setName(e.target.value)}
              placeholder="Your full name" required />
          </div>

          <label>Username</label>
          <div className="auth-input">
            <User size={18} />
            <input value={username} onChange={e => setUsername(e.target.value)}
              placeholder="Choose a username" required />
          </div>

          <label>Email address</label>
          <div className="auth-input">
            <Mail size={18} />
            <input type="email" value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com" required />
          </div>

          <label>Password</label>
          <div className="auth-input">
            <Lock size={18} />
            <input type="password" value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Create a password" minLength={8} required />
          </div>

          <label>Your college</label>
          <select className="auth-select" value={collegeId}
            onChange={e => setCollegeId(e.target.value)} required>
            <option value="">Select your college</option>
            {colleges.map(college => (
              <option key={college.id} value={college.id}>
                {college.name}{college.city ? ` - ${college.city}` : ''}
              </option>
            ))}
          </select>

          {error && <p className="auth-error">{error}</p>}

          <button className="primary-button auth-submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create my account'}
            <ArrowRight size={18} />
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  )
}
