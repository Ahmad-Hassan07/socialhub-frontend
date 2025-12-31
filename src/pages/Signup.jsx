import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Loader2, Lock } from 'lucide-react'

export default function Signup() {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    displayName: '',
    age: '',
    bio: '',
    isPrivate: false,
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signup } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (parseInt(formData.age) < 16) {
      setError('You must be at least 16 years old')
      return
    }

    setLoading(true)

    try {
      const result = await signup({
        ...formData,
        age: parseInt(formData.age),
      })

      if (result.success) {
        navigate('/')
      } else {
        setError(result.error || 'Signup failed')
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-900 via-secondary-900 to-dark-900 px-4 py-12">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="text-6xl font-bold mb-2">
            <span className="bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">
              Social
            </span>
            <span className="bg-gradient-to-r from-secondary-500 to-secondary-600 bg-clip-text text-transparent">
              Hub
            </span>
          </div>
          <p className="text-gray-400 text-lg">Join the community today</p>
        </div>

        {/* Signup Card */}
        <div className="card animate-slide-up">
          <h2 className="text-2xl font-bold mb-6 text-center bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
            Create Account
          </h2>
          
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded-lg mb-4 animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Username
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="input-field"
                placeholder="Choose a unique username"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Display Name
              </label>
              <input
                type="text"
                name="displayName"
                value={formData.displayName}
                onChange={handleChange}
                className="input-field"
                placeholder="Your full name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="input-field"
                placeholder="Create a strong password"
                required
                minLength="6"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Age
              </label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                className="input-field"
                placeholder="Your age (16+)"
                required
                min="16"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Bio (Optional)
              </label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                className="input-field"
                placeholder="Tell us about yourself..."
                rows="3"
              />
            </div>

            <div className="flex items-center space-x-3 p-4 bg-dark-700 rounded-lg">
              <input
                type="checkbox"
                name="isPrivate"
                id="isPrivate"
                checked={formData.isPrivate}
                onChange={handleChange}
                className="w-5 h-5 text-primary-500 bg-dark-600 border-dark-500 rounded focus:ring-primary-500"
              />
              <label htmlFor="isPrivate" className="flex items-center space-x-2 text-sm text-gray-300">
                <Lock size={16} className="text-primary-400" />
                <span>Make my account private</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={22} />
                  Creating account...
                </>
              ) : (
                'Sign Up'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-400">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-500 hover:text-primary-400 font-semibold transition-colors">
                Login
              </Link>
            </p>
          </div>
        </div>

        {/* Creator Credit */}
        <div className="text-center mt-8 animate-fade-in">
          <p className="text-gray-500 text-sm">
            Created with ❤️ by{' '}
            <span className="bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent font-bold">
              Ahmad Hassan
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}