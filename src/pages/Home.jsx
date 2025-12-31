import { useQuery } from '@tanstack/react-query'
import { feedAPI } from '../services/api'
import Navbar from '../components/Navbar'
import PostComposer from '../components/PostComposer'
import PostCard from '../components/PostCard'
import Loading from '../components/Loading'
import { RefreshCw } from 'lucide-react'

export default function Home() {
  const { data: posts, isLoading, refetch } = useQuery({
    queryKey: ['homeFeed'],
    queryFn: () => feedAPI.home(20),
  })

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
            Home Feed
          </h1>
          <button
            onClick={() => refetch()}
            className="btn-outline py-2 px-4 flex items-center space-x-2"
          >
            <RefreshCw size={18} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Post Composer */}
        <PostComposer />

        {/* Feed */}
        <div className="mt-8 space-y-6">
          {isLoading ? (
            <Loading />
          ) : !posts || (Array.isArray(posts) && posts.length === 0) ? (
            <div className="card text-center py-12">
              <p className="text-gray-400 text-lg mb-4">Your feed is empty</p>
              <p className="text-gray-500">Follow users to see their posts here</p>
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