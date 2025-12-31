import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { plotTwistAPI } from '../services/api'
import Navbar from '../components/Navbar'
import Loading from '../components/Loading'
import { Zap, Plus, ChevronRight, Send } from 'lucide-react'

export default function PlotTwist() {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newStory, setNewStory] = useState('')
  const [selectedThread, setSelectedThread] = useState(null)
  const [continueSentence, setContinueSentence] = useState('')
  const [expandedNode, setExpandedNode] = useState(null)
  const queryClient = useQueryClient()

  const { data: topThreads, isLoading } = useQuery({
    queryKey: ['topThreads'],
    queryFn: () => plotTwistAPI.getTopThreads(10),
  })

  const { data: children } = useQuery({
    queryKey: ['threadChildren', expandedNode],
    queryFn: () => plotTwistAPI.getChildren(expandedNode, 10),
    enabled: !!expandedNode,
  })

  const createThreadMutation = useMutation({
    mutationFn: (sentence) => plotTwistAPI.createThread(sentence),
    onSuccess: () => {
      setNewStory('')
      setShowCreateForm(false)
      queryClient.invalidateQueries(['topThreads'])
    },
  })

  const continueThreadMutation = useMutation({
    mutationFn: ({ nodeId, sentence }) => plotTwistAPI.continueThread(nodeId, sentence),
    onSuccess: () => {
      setContinueSentence('')
      setExpandedNode(null)
      queryClient.invalidateQueries(['threadChildren'])
    },
  })

  const handleCreateThread = (e) => {
    e.preventDefault()
    if (newStory.trim()) {
      createThreadMutation.mutate(newStory.trim())
    }
  }

  const handleContinue = (e) => {
    e.preventDefault()
    if (continueSentence.trim() && selectedThread) {
      continueThreadMutation.mutate({
        nodeId: selectedThread,
        sentence: continueSentence.trim()
      })
    }
  }

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
              <Zap className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
                PlotTwist
              </h1>
              <p className="text-gray-400">Collaborative Storytelling</p>
            </div>
          </div>

          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>New Story</span>
          </button>
        </div>

        {/* Info Card */}
        <div className="card mb-8 bg-gradient-to-r from-primary-500/10 to-secondary-500/10 border-primary-500/20">
          <p className="text-gray-300">
            <span className="font-semibold text-primary-400">PlotTwist</span> is where stories come alive through collaboration. 
            Start a story or continue someone else's narrative. Every choice creates a new branch!
          </p>
        </div>

        {/* Create Story Form */}
        {showCreateForm && (
          <div className="card mb-8 animate-fade-in">
            <h3 className="text-xl font-semibold text-white mb-4">Start a New Story</h3>
            <form onSubmit={handleCreateThread}>
              <textarea
                value={newStory}
                onChange={(e) => setNewStory(e.target.value)}
                placeholder="Once upon a time..."
                className="input-field resize-none mb-4"
                rows="3"
                maxLength="200"
              />
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">{newStory.length}/200</span>
                <div className="space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="btn-outline px-6"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!newStory.trim() || createThreadMutation.isPending}
                    className="btn-primary px-6"
                  >
                    {createThreadMutation.isPending ? 'Creating...' : 'Create Story'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Top Stories */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-2">
            <span>Top Stories</span>
          </h2>

          {isLoading ? (
            <Loading />
          ) : !topThreads || (Array.isArray(topThreads) && topThreads.length === 0) ? (
            <div className="card text-center py-12">
              <Zap className="mx-auto mb-4 text-gray-500" size={48} />
              <p className="text-gray-400 text-lg mb-2">No stories yet</p>
              <p className="text-gray-500">Be the first to start a collaborative story!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {(Array.isArray(topThreads) ? topThreads : [topThreads]).map((thread) => (
                <div key={thread.nodeId} className="card hover:border-primary-500 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <p className="text-lg text-gray-200 mb-2">{thread.sentence}</p>
                      <p className="text-sm text-gray-400">
                        by <span className="text-primary-400">{thread.authorUsername}</span>
                        {' • '}
                        <span className="text-secondary-400">{thread.childCount || 0} continuations</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 pt-4 border-t border-dark-700">
                    <button
                      onClick={() => {
                        setSelectedThread(thread.nodeId)
                        setExpandedNode(null)
                      }}
                      className="btn-primary flex items-center space-x-2"
                    >
                      <Send size={16} />
                      <span>Continue Story</span>
                    </button>

                    {thread.childCount > 0 && (
                      <button
                        onClick={() => setExpandedNode(expandedNode === thread.nodeId ? null : thread.nodeId)}
                        className="btn-outline flex items-center space-x-2"
                      >
                        <ChevronRight size={16} />
                        <span>View Branches</span>
                      </button>
                    )}
                  </div>

                  {/* Continue Form */}
                  {selectedThread === thread.nodeId && (
                    <form onSubmit={handleContinue} className="mt-4 pt-4 border-t border-dark-700 animate-fade-in">
                      <textarea
                        value={continueSentence}
                        onChange={(e) => setContinueSentence(e.target.value)}
                        placeholder="Continue the story..."
                        className="input-field resize-none mb-3"
                        rows="2"
                        maxLength="200"
                        autoFocus
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">{continueSentence.length}/200</span>
                        <div className="space-x-3">
                          <button
                            type="button"
                            onClick={() => setSelectedThread(null)}
                            className="btn-outline px-4 py-2"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={!continueSentence.trim() || continueThreadMutation.isPending}
                            className="btn-primary px-4 py-2"
                          >
                            {continueThreadMutation.isPending ? 'Continuing...' : 'Continue'}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  {/* Child Nodes */}
                  {expandedNode === thread.nodeId && children && (
                    <div className="mt-4 pt-4 border-t border-dark-700 space-y-3 animate-fade-in">
                      <p className="text-sm font-semibold text-gray-400">Story Branches:</p>
                      {(Array.isArray(children) ? children : [children]).map((child) => (
                        <div key={child.nodeId} className="bg-dark-700 p-4 rounded-lg">
                          <p className="text-gray-200 mb-2">{child.sentence}</p>
                          <p className="text-xs text-gray-400">
                            by <span className="text-primary-400">{child.authorUsername}</span>
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}