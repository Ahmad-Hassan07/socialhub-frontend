import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { postAPI } from '../services/api'
import { Send, Loader2 } from 'lucide-react'

export default function PostComposer() {
  const [text, setText] = useState('')
  const queryClient = useQueryClient()

  const createPostMutation = useMutation({
    mutationFn: (text) => postAPI.create(text),
    onSuccess: () => {
      setText('')
      queryClient.invalidateQueries(['homeFeed'])
      queryClient.invalidateQueries(['exploreFeed'])
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (text.trim()) {
      createPostMutation.mutate(text.trim())
    }
  }

  const detectHashtags = (text) => {
    const regex = /#\w+/g
    const matches = text.match(regex)
    return matches || []
  }

  const hashtags = detectHashtags(text)

  return (
    <div className="card animate-fade-in">
      <form onSubmit={handleSubmit}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What's on your mind?"
          className="input-field resize-none"
          rows="3"
          maxLength="280"
        />
        
        <div className="flex items-center justify-between mt-4">
          <div className="flex flex-wrap gap-2">
            {hashtags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-primary-500/20 text-primary-400 rounded-full text-sm"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-400">
              {text.length}/280
            </span>
            <button
              type="submit"
              disabled={!text.trim() || createPostMutation.isPending}
              className="btn-primary flex items-center space-x-2"
            >
              {createPostMutation.isPending ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  <span>Posting...</span>
                </>
              ) : (
                <>
                  <Send size={18} />
                  <span>Post</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}