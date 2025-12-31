import { useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { userAPI, followAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import Loading from '../components/Loading'
import { Lock, UserPlus, UserMinus } from 'lucide-react'
import { useState } from 'react'

export default function Profile() {
  const { username } = useParams()
  const { user: currentUser } = useAuth()
  const queryClient = useQueryClient()
  const [isFollowing, setIsFollowing] = useState(false)
  const [followMessage, setFollowMessage] = useState('')

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', username],
    queryFn: () => userAPI.getByUsername(username),
  })

  const followMutation = useMutation({
    mutationFn: () => followAPI.follow(username),
    onSuccess: (data) => {
      if (data.success) {
        setIsFollowing(true)
        setFollowMessage(data.message || 'Followed successfully')
        setTimeout(() => setFollowMessage(''), 3000)
      }
      queryClient.invalidateQueries(['profile', username])
    },
    onError: (error) => {
      setFollowMessage(error.response?.data?.error || 'Follow failed')
      setTimeout(() => setFollowMessage(''), 3000)
    }
  })

  const unfollowMutation = useMutation({
    mutationFn: () => followAPI.unfollow(username),
    onSuccess: () => {
      setIsFollowing(false)
      setFollowMessage('Unfollowed')
      setTimeout(() => setFollowMessage(''), 3000)
      queryClient.invalidateQueries(['profile', username])
    },
  })

  const isOwnProfile = currentUser?.username === username

  if (isLoading) return <Loading />

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Success Message */}
        {followMessage && (
          <div className="mb-4 bg-primary-500/20 border border-primary-500 text-primary-400 px-4 py-3 rounded-lg animate-fade-in">
            {followMessage}
          </div>
        )}

        {/* Profile Header */}
        <div className="card mb-8">
          <div className="flex items-start space-x-6">
            {/* Avatar */}
            <div className="w-32 h-32 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white font-bold text-5xl flex-shrink-0">
              {profile?.username?.[0]?.toUpperCase() || 'U'}
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-white mb-1">
                    {profile?.displayName || username}
                  </h1>
                  <p className="text-gray-400 text-lg">@{username}</p>
                </div>

                {/* Follow Button */}
                {!isOwnProfile && (
                  <div>
                    {isFollowing ? (
                      <button
                        onClick={() => unfollowMutation.mutate()}
                        disabled={unfollowMutation.isPending}
                        className="btn-outline flex items-center space-x-2"
                      >
                        <UserMinus size={18} />
                        <span>Unfollow</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => followMutation.mutate()}
                        disabled={followMutation.isPending}
                        className="btn-primary flex items-center space-x-2"
                      >
                        <UserPlus size={18} />
                        <span>
                          {followMutation.isPending ? 'Following...' : 'Follow'}
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Bio */}
              {profile?.bio && (
                <p className="text-gray-300 mb-4">{profile.bio}</p>
              )}

              {/* Private Account Badge */}
              {profile?.isPrivate && (
                <div className="inline-flex items-center space-x-2 px-4 py-2 bg-dark-700 rounded-lg border border-dark-600">
                  <Lock size={16} className="text-primary-400" />
                  <span className="text-sm text-gray-300">Private Account</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Posts */}
        {profile?.isPrivate && !isFollowing && !isOwnProfile ? (
          <div className="card text-center py-12">
            <Lock size={48} className="mx-auto mb-4 text-gray-500" />
            <p className="text-gray-400 text-lg mb-2">This account is private</p>
            <p className="text-gray-500">Follow to see their posts</p>
          </div>
        ) : (
          <div className="card text-center py-12">
            <p className="text-gray-400 text-lg mb-2">Posts</p>
            <p className="text-gray-500">User posts will appear here</p>
          </div>
        )}
      </div>
    </div>
  )
}