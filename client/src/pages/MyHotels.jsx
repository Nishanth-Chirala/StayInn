import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext'

const statusStyles = {
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
}

const MyHotels = () => {
  const { user, axios, getToken, setShowHotelReg } = useAppContext()
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchHotels = async () => {
      if (!user) {
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')
      try {
        const { data } = await axios.get('/api/hotels', {
          headers: { Authorization: `Bearer ${await getToken()}` },
        })
        if (!data.success) {
          throw new Error(data.message || 'Unable to load your hotel applications.')
        }
        setHotels(data.hotels)
      } catch (requestError) {
        setError(requestError.message || 'Unable to load your hotel applications.')
      } finally {
        setLoading(false)
      }
    }

    fetchHotels()
  }, [user, axios, getToken])

  return (
    <main className='min-h-[70vh] px-4 pb-20 pt-32 md:px-16 lg:px-24 xl:px-32'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div>
          <h1 className='font-playfair text-4xl'>My hotel applications</h1>
          <p className='mt-2 text-gray-500'>Check the review status of the properties you have submitted.</p>
        </div>
        {user && (
          <button
            type='button'
            onClick={() => setShowHotelReg(true)}
            className='rounded bg-primary px-5 py-2.5 text-white'
          >
            List another hotel
          </button>
        )}
      </div>

      {!user ? (
        <p className='mt-10 text-gray-600'>Sign in to view your hotel applications.</p>
      ) : loading ? (
        <p className='mt-10 text-gray-600'>Loading your applications...</p>
      ) : error ? (
        <p className='mt-10 text-red-600'>{error}</p>
      ) : hotels.length === 0 ? (
        <p className='mt-10 text-gray-600'>You have not submitted a hotel yet.</p>
      ) : (
        <div className='mt-8 grid gap-4'>
          {hotels.map((hotel) => (
            <article key={hotel._id} className='rounded-xl border border-gray-200 bg-white p-5 shadow-sm'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <h2 className='font-playfair text-2xl'>{hotel.name}</h2>
                <span className={`rounded-full px-3 py-1 text-sm font-medium capitalize ${statusStyles[hotel.status] || 'bg-gray-100 text-gray-700'}`}>
                  {hotel.status}
                </span>
              </div>
              <p className='mt-2 text-gray-600'>{hotel.address}, {hotel.city}</p>
              <p className='mt-1 text-sm text-gray-500'>Contact: {hotel.contact}</p>
              {hotel.status === 'pending' && (
                <p className='mt-3 text-sm text-amber-800'>Your hotel is not bookable while the application is being reviewed.</p>
              )}
              {hotel.status === 'rejected' && (
                <p className='mt-3 text-sm text-red-700'>This application was not approved. You can submit another hotel application if needed.</p>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default MyHotels
