'use client'
import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { 
  Edit3, 
  Eye, 
  Users, 
  Heart, 
  MessageCircle, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar,
  Save,
  ArrowLeft,
  Star,
  Clock,
  Plane,
  User
} from 'lucide-react'
import Cookies from 'js-cookie'
import { toast } from 'react-toastify'
import api from '@/lib/axios';  // Import the centralized API instance

const EditTravelCompanionPage = () => {
  const { id } = useParams()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('edit')
  const [travelPost, setTravelPost] = useState(null)
  const [interestedUsers, setInterestedUsers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  
  // Form states
  const [editData, setEditData] = useState({
    title: '',
    traveler_name: '',
    traveler_age: '',
    traveler_gender: '',
    departure_airport: '',
    arrival_airport: '',
    departure_date: '',
    departure_time: '',
    flight_number: '',
    airline: '',
    description: ''
  })

  const token = Cookies.get("userToken")

  // Fetch travel companion details and interested users
  useEffect(() => {
    const fetchData = async () => {
      if (!id) return
      setIsLoading(true)
      
      try {
        // Fetch travel companion details
        const travelResponse = await api.get(`/api/v1/travel-companion/${id}`);
        
        const propertyData = travelResponse.data.data.travelCompanion; // Assuming structure based on typical API response

        setTravelPost(propertyData)
        setEditData({
          title: propertyData.title || '',
          traveler_name: propertyData.traveler_name || '',
          traveler_age: propertyData.traveler_age || '',
          traveler_gender: propertyData.traveler_gender || '',
          departure_airport: propertyData.departure_airport || '',
          arrival_airport: propertyData.arrival_airport || '',
          departure_date: propertyData.departure_date || '',
          departure_time: propertyData.departure_time || '',
          flight_number: propertyData.flight_number || '',
          airline: propertyData.airline || '',
          description: propertyData.description || ''
        })

        // Mock interested users data
        setInterestedUsers([
          {
            id: 1,
            name: 'Sarah Wilson',
            email: 'sarah@example.com',
            phone: '+1-234-567-8900',
            avatar: '/images/avatar1.jpg',
            rating: 4.9,
            interested_date: '2024-01-15',
            message: 'Hi! I am also traveling to NYC on the same flight. Would love to connect!',
            verified: true,
            age: 26,
            gender: 'Female'
          },
          {
            id: 2,
            name: 'Mike Johnson',
            email: 'mike@example.com',
            phone: '+1-234-567-8901',
            avatar: '/images/avatar2.jpg',
            rating: 4.7,
            interested_date: '2024-01-14',
            message: 'I am traveling to NYC around the same time. Let me know if you would like to meet up!',
            verified: true,
            age: 32,
            gender: 'Male'
          }
        ])
        
      } catch (error) {
        console.error('Error fetching data:', error)
        toast.error('Failed to load travel companion details')
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [id, token])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      // Update travel companion post
      const response = await api.put(`/api/v1/travel-companion/update/${id}`, editData);

      // Mock successful response
      setTimeout(() => {
        toast.success('Travel companion post updated successfully!')
        setTravelPost({ ...travelPost, ...editData })
        setIsSaving(false)
      }, 1000)
      
    } catch (error) {
      console.error('Error updating travel companion post:', error)
      toast.error('Failed to update travel companion post')
      setIsSaving(false)
    }
  }

  const handleInputChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatTime = (timeString) => {
    return new Date(`2024-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#EE436B]"></div>
          <p className="mt-4 text-gray-600">Loading travel companion details...</p>
        </div>
      </div>
    )
  }

  if (!travelPost) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Travel Companion Post Not Found</h2>
          <p className="text-gray-600 mb-4">The travel companion post you're looking for doesn't exist.</p>
          <Button onClick={() => router.push('/user/listings')}>Go Back</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push('/user/listings')}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Edit Travel Companion</h1>
              <p className="text-gray-600">Manage your travel companion post</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <Badge variant="outline" className="text-green-600 border-green-200">
              {travelPost.status || 'Active'}
            </Badge>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="bg-[#EE436B] hover:bg-[#d12d54] text-white flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="edit" className="flex items-center space-x-2">
              <Edit3 className="w-4 h-4" />
              <span>Edit Details</span>
            </TabsTrigger>
            <TabsTrigger value="preview" className="flex items-center space-x-2">
              <Eye className="w-4 h-4" />
              <span>Preview</span>
            </TabsTrigger>
            <TabsTrigger value="interested" className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>Interested Users ({interestedUsers.length})</span>
            </TabsTrigger>
          </TabsList>

          {/* Edit Tab */}
          <TabsContent value="edit" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Edit Form */}
              <div className="lg:col-span-2 space-y-6">
                {/* Basic Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Post Title
                      </label>
                      <input
                        type="text"
                        value={editData.title}
                        onChange={(e) => handleInputChange('title', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EE436B]"
                        placeholder="Enter post title"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        value={editData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EE436B]"
                        placeholder="Describe your travel companion needs"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Traveler Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Traveler Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Name
                        </label>
                        <input
                          type="text"
                          value={editData.traveler_name}
                          onChange={(e) => handleInputChange('traveler_name', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EE436B]"
                          placeholder="Your name"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Age
                        </label>
                        <input
                          type="number"
                          value={editData.traveler_age}
                          onChange={(e) => handleInputChange('traveler_age', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EE436B]"
                          placeholder="Age"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Gender
                        </label>
                        <select
                          value={editData.traveler_gender}
                          onChange={(e) => handleInputChange('traveler_gender', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EE436B]"
                        >
                          <option value="">Select gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Flight Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Flight Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Departure Airport
                        </label>
                        <input
                          type="text"
                          value={editData.departure_airport}
                          onChange={(e) => handleInputChange('departure_airport', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EE436B]"
                          placeholder="e.g., LAX"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Arrival Airport
                        </label>
                        <input
                          type="text"
                          value={editData.arrival_airport}
                          onChange={(e) => handleInputChange('arrival_airport', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EE436B]"
                          placeholder="e.g., JFK"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Departure Date
                        </label>
                        <input
                          type="date"
                          value={editData.departure_date}
                          onChange={(e) => handleInputChange('departure_date', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EE436B]"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Departure Time
                        </label>
                        <input
                          type="time"
                          value={editData.departure_time}
                          onChange={(e) => handleInputChange('departure_time', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EE436B]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Flight Number
                        </label>
                        <input
                          type="text"
                          value={editData.flight_number}
                          onChange={(e) => handleInputChange('flight_number', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EE436B]"
                          placeholder="e.g., AA123"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Airline
                        </label>
                        <input
                          type="text"
                          value={editData.airline}
                          onChange={(e) => handleInputChange('airline', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EE436B]"
                          placeholder="e.g., American Airlines"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Quick Stats */}
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Stats</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Views</span>
                      <div className="flex items-center space-x-1">
                        <Eye className="w-4 h-4 text-[#EE436B]" />
                        <span className="font-semibold">89</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Interested</span>
                      <div className="flex items-center space-x-1">
                        <Heart className="w-4 h-4 text-[#EE436B]" />
                        <span className="font-semibold">{interestedUsers.length}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Messages</span>
                      <div className="flex items-center space-x-1">
                        <MessageCircle className="w-4 h-4 text-[#EE436B]" />
                        <span className="font-semibold">5</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Activity */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center space-x-3 text-sm">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">Sarah viewed your post</span>
                      <span className="text-xs text-gray-400">1h ago</span>
                    </div>
                    
                    <div className="flex items-center space-x-3 text-sm">
                      <Heart className="w-4 h-4 text-[#EE436B]" />
                      <span className="text-gray-600">Mike showed interest</span>
                      <span className="text-xs text-gray-400">3h ago</span>
                    </div>
                    
                    <div className="flex items-center space-x-3 text-sm">
                      <MessageCircle className="w-4 h-4 text-blue-500" />
                      <span className="text-gray-600">New message from Sarah</span>
                            <span className="text-xs text-gray-400">1d ago</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Preview Tab */}
          <TabsContent value="preview">
            <Card>
              <CardHeader>
                <CardTitle>Travel Companion Preview</CardTitle>
                <p className="text-gray-600">This is how your travel companion post will appear to others</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Travel Companion Card Preview */}
                  <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl">
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">{editData.title}</h2>
                        <p className="text-gray-600 mt-2">{editData.description}</p>
                      </div>
                      
                      {/* Traveler Info */}
                      <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-center w-12 h-12 bg-[#EE436B] text-white rounded-full">
                          <User className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{editData.traveler_name}</h3>
                          <p className="text-sm text-gray-600">{editData.traveler_age} years old • {editData.traveler_gender}</p>
                        </div>
                      </div>

                      {/* Flight Route */}
                      <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                        <div className="text-center">
                          <div className="text-lg font-bold text-gray-900">{editData.departure_airport}</div>
                          <div className="text-sm text-gray-600">Departure</div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-0.5 bg-[#EE436B]"></div>
                          <Plane className="w-6 h-6 text-[#EE436B]" />
                          <div className="w-8 h-0.5 bg-[#EE436B]"></div>
                        </div>
                        
                        <div className="text-center">
                          <div className="text-lg font-bold text-gray-900">{editData.arrival_airport}</div>
                          <div className="text-sm text-gray-600">Arrival</div>
                        </div>
                      </div>

                      {/* Flight Details */}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span>{formatDate(editData.departure_date)}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span>{formatTime(editData.departure_time)}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Plane className="w-4 h-4 text-gray-400" />
                          <span>{editData.flight_number}</span>
                        </div>
                        <div className="text-gray-600">
                          <span>{editData.airline}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Interested Users Tab */}
          <TabsContent value="interested">
            <Card>
              <CardHeader>
                <CardTitle>Interested Users ({interestedUsers.length})</CardTitle>
                <p className="text-gray-600">People who have shown interest in your travel companion post</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {interestedUsers.length > 0 ? (
                    interestedUsers.map((user) => (
                      <Card key={user.id} className="p-4">
                        <div className="flex items-start space-x-4">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={user.avatar} alt={user.name} />
                            <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <h3 className="font-semibold text-gray-900">{user.name}</h3>
                                {user.verified && (
                                  <Badge variant="outline" className="text-green-600 border-green-200">
                                    Verified
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center space-x-1 text-sm text-gray-600">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span>{user.rating}</span>
                              </div>
                            </div>
                            
                            <div className="text-sm text-gray-600">
                              <p>{user.age} years old • {user.gender}</p>
                              <p>Interested on {formatDate(user.interested_date)}</p>
                            </div>
                            
                            <div className="bg-gray-50 p-3 rounded-lg">
                              <p className="text-sm text-gray-700">"{user.message}"</p>
                            </div>
                            
                            <div className="flex items-center space-x-3">
                              <Button size="sm" className="bg-[#EE436B] hover:bg-[#d12d54] text-white">
                                <MessageCircle className="w-4 h-4 mr-2" />
                                Message
                              </Button>
                              <Button size="sm" variant="outline">
                                <Phone className="w-4 h-4 mr-2" />
                                Call
                              </Button>
                              <Button size="sm" variant="outline">
                                <Mail className="w-4 h-4 mr-2" />
                                Email
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No interested users yet</h3>
                      <p className="text-gray-600">When people show interest in your travel companion post, they'll appear here.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default EditTravelCompanionPage
