import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { postAPI } from '../services/api'
import { Heart, MessageCircle, Send } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function PostCard({ post }) {
  const [showComments, setShowComments] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [comments, setComments] = useState([])
  const queryClient = useQueryClient()

  const likeMutation = useMutation({
    mutationFn: () => postAPI.like(post.postId),
    onSuccess: () => {
      queryClient.invalidateQueries(['homeFeed'])
      queryClient.invalidateQueries(['exploreFeed'])
    },
  })

  const commentMutation = useMutation({
    mutationFn: (text) => postAPI.comment(post.postId, text),
    onSuccess: () => {
      setCommentText('')
      loadComments()
    },
  })

  const loadComments = async () => {
    const data = await postAPI.getComments(post.postId)
    setComments(Array.isArray(data) ? data : [])
  }

  const handleShowComments = async () => {
    if (!showComments) {
      await loadComments()
    }
    setShowComments(!showComments)
  }

  const handleComment = (e) => {
    e.preventDefault()
    if (commentText.trim()) {
      commentMutation.mutate(commentText.trim())
    }
  }

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp * 1000)
    const now = new Date()
    const diff = Math.floor((now - date) / 1000)

    if (diff < 60) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`
    return date.toLocaleDateString()
  }

  const renderTextWithHashtags = (text) => {
    const parts = text.split(/(#\w+)/g)
    return parts.map((part, index) => {
      if (part.startsWith('#')) {
        return (
          <span key={index} className="text-primary-400 hover:text-primary-300 cursor-pointer">
            {part}
          </span>
        )
      }
      return <span key={index}>{part}</span>
    })
  }

  return (
    <div className="post-card animate-fade-in">
      {/* Post Header */}
      <div className="flex items-center space-x-3 mb-4">
        <Link to={`/${post.authorUsername}`} className="flex items-center space-x-3 flex-1">
          <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
            {post.authorUsername?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <p className="font-semibold text-white hover:text-primary-400 transition-colors">
              {post.authorUsername}
            </p>
            <p className="text-sm text-gray-400">{formatTimestamp(post.timestamp)}</p>
          </div>
        </Link>
      </div>

      {/* Post Content */}
      <p className="text-gray-200 mb-4 leading-relaxed">
        {renderTextWithHashtags(post.text)}
      </p>

      {/* Post Actions */}
      <div className="flex items-center space-x-6 border-t border-dark-700 pt-4">
        <button
          onClick={() => likeMutation.mutate()}
          disabled={likeMutation.isPending}
          className="flex items-center space-x-2 text-gray-400 hover:text-red-500 transition-colors"
        >
          <Heart size={20} />
          <span>{post.likes || 0}</span>
        </button>

        <button
          onClick={handleShowComments}
          className="flex items-center space-x-2 text-gray-400 hover:text-primary-500 transition-colors"
        >
          <MessageCircle size={20} />
          <span>{post.comments || 0}</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-4 pt-4 border-t border-dark-700 space-y-3">
          {/* Comment Form */}
          <form onSubmit={handleComment} className="flex space-x-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              className="input-field text-sm py-2"
            />
            <button
              type="submit"
              disabled={!commentText.trim() || commentMutation.isPending}
              className="btn-primary py-2 px-4"
            >
              <Send size={16} />
            </button>
          </form>

          {/* Comments List */}
          <div className="space-y-3">
            {comments.map((comment, index) => (
              <div key={index} className="bg-dark-700 p-3 rounded-lg">
                <p className="font-semibold text-sm text-primary-400 mb-1">
                  {comment.authorUsername}
                </p>
                <p className="text-sm text-gray-300">{comment.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}