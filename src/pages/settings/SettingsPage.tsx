
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  User,
  Mail,
  AtSign,
  Zap,
  Trophy,
  Sun,
  Moon,
  LogOut,
  Palette,
  Save,
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { apiRequest } from '../../services/api'

interface UserProfile {
  username: string
  email: string
  full_name: string
  total_xp: number
  level: number
}

export default function SettingsPage() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()

  const [profile, setProfile] = useState<UserProfile>({
    username: '',
    email: '',
    full_name: '',
    total_xp: 0,
    level: 1,
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await apiRequest('/auth/me')
        setProfile(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load profile')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const updated = await apiRequest('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name: profile.full_name,
          username: profile.username,
          email: profile.email,
        }),
      })

      setProfile(updated)
      setMessage('Profile updated successfully!')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile')
    } finally {
      setSaving(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('mindrush_token')
    navigate('/login')
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">

        <Link to="/dashboard" className="back-link">
          <ArrowLeft size={18} /> Back to Dashboard
        </Link>

        <div className="dashboard-header">
          <div>
            <h1>Settings</h1>
            <p>Manage your MindRush account and preferences.</p>
          </div>
        </div>

        <div className="settings-layout">

          <section className="settings-card">
            <div className="settings-title">
              <User size={21} />
              <div>
                <h2>Account Information</h2>
                <p>Edit your personal account details</p>
              </div>
            </div>

            {loading ? (
              <p>Loading profile...</p>
            ) : (
              <form onSubmit={handleSave}>
                <div className="settings-fields">

                  <div className="settings-field">
                    <label><User size={15} /> Full Name</label>
                    <input
                      className="settings-input"
                      value={profile.full_name}
                      onChange={(e) =>
                        setProfile({ ...profile, full_name: e.target.value })
                      }
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="settings-field">
                    <label><AtSign size={15} /> Username</label>
                    <input
                      className="settings-input"
                      value={profile.username}
                      onChange={(e) =>
                        setProfile({ ...profile, username: e.target.value })
                      }
                      placeholder="Enter username"
                      required
                    />
                  </div>

                  <div className="settings-field">
                    <label><Mail size={15} /> Email Address</label>
                    <input
                      className="settings-input"
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile({ ...profile, email: e.target.value })
                      }
                      placeholder="Enter email"
                      required
                    />
                  </div>

                </div>

                {message && <p className="settings-success">{message}</p>}
                {error && <p className="settings-error">{error}</p>}

                <button
                  className="settings-save"
                  type="submit"
                  disabled={saving}
                >
                  <Save size={18} />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            )}
          </section>

          <section className="settings-card">
            <div className="settings-title">
              <Trophy size={21} />
              <div>
                <h2>Your Progress</h2>
                <p>Your learning achievements</p>
              </div>
            </div>

            <div className="settings-progress">
              <div className="settings-progress-item">
                <Zap size={24} />
                <span>Total XP</span>
                <strong>{profile.total_xp} XP</strong>
              </div>

              <div className="settings-progress-item">
                <Trophy size={24} />
                <span>Current Level</span>
                <strong>Level {profile.level}</strong>
              </div>
            </div>
          </section>

          <section className="settings-card">
            <div className="settings-title">
              <Palette size={21} />
              <div>
                <h2>Appearance</h2>
                <p>Choose your preferred appearance.</p>
              </div>
            </div>

            <div className="settings-option">
              <div className="settings-option-info">
                {theme === 'dark' ? <Moon size={23} /> : <Sun size={23} />}
                <div>
                  <strong>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</strong>
                  <p>Switch between light and dark themes.</p>
                </div>
              </div>

              <button
                className="settings-toggle"
                type="button"
                onClick={toggleTheme}
              >
                {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
              </button>
            </div>
          </section>

          <section className="settings-card">
            <div className="settings-title">
              <LogOut size={21} />
              <div>
                <h2>Account Actions</h2>
                <p>Sign out of your MindRush account.</p>
              </div>
            </div>

            <button
              className="settings-logout"
              type="button"
              onClick={logout}
            >
              <LogOut size={18} /> Logout
            </button>
          </section>

        </div>
      </div>
    </div>
  )
}
