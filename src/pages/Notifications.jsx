import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { followAPI } from '../services/api'
import Navbar from '../components/Navbar'
import Loading from '../components/Loading'
import { Bell, Check, X } from 'lucide-react'

export default function Notifications() {
  const queryClient = useQueryClient()

  const { data: requests, isLoading } = useQuery({
    queryKey: ['followRequests'],
    queryFn: () => followAPI.getRequests(),
  })

  const acceptMutation = useMutation({
    mutationFn: (id) => followAPI.acceptRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['followRequests'])
    },
  })

  const rejectMutation = useMutation({
    mutationFn: (id) => followAPI.rejectRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['followRequests'])
    },
  })

  const handleAccept = (requestId) => {
    acceptMutation.mutate(requestId)
  }

  const handleReject = (requestId) => {
    rejectMutation.mutate(requestId)
  }

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
            <Bell className="text-white" size={28} />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
            Notifications
          </h1>
        </div>

        {/* Follow Requests */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Follow Requests</h2>
          
          {isLoading ? (
            <Loading />
          ) : !requests || (Array.isArray(requests) && requests.length === 0) ? (
            <div className="card text-center py-12">
              <Bell className="mx-auto mb-4 text-gray-500" size={48} />
              <p className="text-gray-400 text-lg mb-2">No notifications</p>
              <p className="text-gray-500">You're all caught up!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {(Array.isArray(requests) ? requests : [requests]).map((request) => (
                <div key={request.requestId} className="card animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                        {request.fromUsername?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <div>
                        <p className="font-semibold text-white text-lg">
                          {request.fromUsername}
                        </p>
                        <p className="text-gray-400 text-sm">
                          wants to follow you
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => handleAccept(request.requestId)}
                        disabled={acceptMutation.isPending}
                        className="btn-primary flex items-center space-x-2 py-2 px-4"
                      >
                        <Check size={18} />
                        <span>Accept</span>
                      </button>
                      <button
                        onClick={() => handleReject(request.requestId)}
                        disabled={rejectMutation.isPending}
                        className="btn-outline flex items-center space-x-2 py-2 px-4 border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                      >
                        <X size={18} />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Activity Section (Placeholder) */}
        <div className="mt-12">
          <h2 className="text-xl font-semibold text-white mb-4">Recent Activity</h2>
          <div className="card text-center py-8">
            <p className="text-gray-400">Activity notifications will appear here</p>
          </div>
        </div>
      </div>
    </div>
  )
}