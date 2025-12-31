import { useQuery } from '@tanstack/react-query'
import { feedAPI } from '../services/api'
import Navbar from '../components/Navbar'
import PostCard from '../components/PostCard'
import Loading from '../components/Loading'
import { TrendingUp, RefreshCw } from 'lucide-react'

export default function Explore() {
  const { data: posts, isLoading, refetch } = useQuery({
    queryKey: ['exploreFeed'],
    queryFn: () => feedAPI.explore(20),
  })

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <TrendingUp className="text-secondary-500" size={32} />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
              Explore
            </h1>
          </div>
          <button
            onClick={() => refetch()}
            className="btn-outline py-2 px-4 flex items-center space-x-2"
          >
            <RefreshCw size={18} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Info Card */}
        <div className="card mb-6 bg-gradient-to-r from-primary-500/10 to-secondary-500/10 border-primary-500/20">
          <p className="text-gray-300">
            Discover trending posts from the community, ranked by engagement
          </p>
        </div>

        {/* Explore Feed */}
        <div className="space-y-6">
          {isLoading ? (
            <Loading />
          ) : !posts || (Array.isArray(posts) && posts.length === 0) ? (
            <div className="card text-center py-12">
              <p className="text-gray-400 text-lg mb-4">No posts yet</p>
              <p className="text-gray-500">Be the first to create a post!</p>
            </div>
          ) : (
            <>
              {Array.isArray(posts) ? (
                posts.map((post) => <PostCard key={post.postId} post={post} />)
              ) : (
                <PostCard post={posts} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}