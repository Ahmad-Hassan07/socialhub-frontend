import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { searchAPI } from '../services/api'
import Navbar from '../components/Navbar'
import PostCard from '../components/PostCard'
import { Search as SearchIcon, User, Hash } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Search() {
  const [searchType, setSearchType] = useState('users') // 'users' or 'hashtags'
  const [query, setQuery] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const { data: userResults, isLoading: usersLoading } = useQuery({
    queryKey: ['searchUsers', searchQuery],
    queryFn: () => searchAPI.users(searchQuery, 20),
    enabled: searchType === 'users' && searchQuery.length > 0,
  })

  const { data: hashtagResults, isLoading: hashtagsLoading } = useQuery({
    queryKey: ['searchHashtag', searchQuery],
    queryFn: () => searchAPI.hashtag(searchQuery, 20),
    enabled: searchType === 'hashtags' && searchQuery.length > 0,
  })

  const handleSearch = (e) => {
    e.preventDefault()
    setSearchQuery(query)
  }

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="flex items-center space-x-3 mb-8">
          <SearchIcon className="text-primary-500" size={32} />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
            Search
          </h1>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-6">
          <div className="flex space-x-4">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchType === 'users' ? 'Search users...' : 'Search hashtags...'}
              className="input-field flex-1"
            />
            <button type="submit" className="btn-primary px-8">
              Search
            </button>
          </div>
        </form>

        {/* Search Type Tabs */}
        <div className="flex space-x-2 mb-8">
          <button
            onClick={() => setSearchType('users')}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
              searchType === 'users'
                ? 'bg-primary-500 text-white'
                : 'bg-dark-800 text-gray-400 hover:bg-dark-700'
            }`}
          >
            <User size={20} />
            <span>Users</span>
          </button>
          <button
            onClick={() => setSearchType('hashtags')}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
              searchType === 'hashtags'
                ? 'bg-secondary-500 text-white'
                : 'bg-dark-800 text-gray-400 hover:bg-dark-700'
            }`}
          >
            <Hash size={20} />
            <span>Hashtags</span>
          </button>
        </div>

        {/* Results */}
        <div>
          {searchType === 'users' ? (
            <div className="space-y-4">
              {usersLoading ? (
                <div className="card text-center py-8">
                  <p className="text-gray-400">Searching...</p>
                </div>
              ) : !searchQuery ? (
                <div className="card text-center py-12">
                  <p className="text-gray-400">Enter a username to search</p>
                </div>
              ) : !userResults || (Array.isArray(userResults) && userResults.length === 0) ? (
                <div className="card text-center py-12">
                  <p className="text-gray-400">No users found</p>
                </div>
              ) : (
                <>
                  {Array.isArray(userResults) ? (
                    userResults.map((user) => (
                      <Link
                        key={user.userId}
                        to={`/${user.username}`}
                        className="card hover:border-primary-500 transition-colors flex items-center space-x-4"
                      >
                        <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                          {user.username[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-lg text-white">{user.displayName}</p>
                          <p className="text-gray-400">@{user.username}</p>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <Link
                      to={`/${userResults.username}`}
                      className="card hover:border-primary-500 transition-colors flex items-center space-x-4"
                    >
                      <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                        {userResults.username[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-lg text-white">{userResults.displayName}</p>
                        <p className="text-gray-400">@{userResults.username}</p>
                      </div>
                    </Link>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {hashtagsLoading ? (
                <div className="card text-center py-8">
                  <p className="text-gray-400">Searching...</p>
                </div>
              ) : !searchQuery ? (
                <div className="card text-center py-12">
                  <p className="text-gray-400">Enter a hashtag to search</p>
                </div>
              ) : !hashtagResults || (Array.isArray(hashtagResults) && hashtagResults.length === 0) ? (
                <div className="card text-center py-12">
                  <p className="text-gray-400">No posts found with #{searchQuery}</p>
                </div>
              ) : (
                <>
                  <div className="card bg-gradient-to-r from-secondary-500/10 to-primary-500/10 border-secondary-500/20 mb-6">
                    <p className="text-lg font-semibold text-secondary-400">
                      Results for <span className="text-primary-400">#{searchQuery}</span>
                    </p>
                  </div>
                  {Array.isArray(hashtagResults) ? (
                    hashtagResults.map((post) => <PostCard key={post.postId} post={post} />)
                  ) : (
                    <PostCard post={hashtagResults} />
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}