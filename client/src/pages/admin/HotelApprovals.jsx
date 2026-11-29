import React, { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAppContext } from '../../context/AppContext'

const HotelApprovals = () => {
  const { axios, getToken, isAdmin, isUserDataLoaded } = useAppContext()
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [actingHotelId, setActingHotelId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isUserDataLoaded || !isAdmin) {
      setLoading(false)
      return
    }

    const fetchPendingHotels = async () => {
      setLoading(true)
      setError('')
      try {
        const { data } = await axios.get('/api/admin/hotels/pending', {
          headers: { Authorization: `Bearer ${await getToken()}` },
        })
        if (!data.success) {
          throw new Error(data.message || 'Unable to load pending hotel applications.')
        }
        setHotels(data.hotels)
      } catch (error) {
        setError(error.message || 'Unable to load pending hotel applications.')
        toast.error(error.message || 'Unable to load pending hotel applications.')
      } finally {
        setLoading(false)
      }
    }

    fetchPendingHotels()
  }, [isUserDataLoaded, isAdmin, axios, getToken])

  const reviewHotel = async (hotelId, decision) => {
    try {
      setActingHotelId(hotelId)
      const { data } = await axios.patch(
        `/api/admin/hotels/${hotelId}/${decision}`,
        {},
        { headers: { Authorization: `Bearer ${await getToken()}` } }
      )
      if (!data.success) {
        throw new Error(data.message || `Unable to ${decision} this hotel.`)
      }
      setHotels((currentHotels) => currentHotels.filter((hotel) => hotel._id !== hotelId))
      toast.success(data.message)
    } catch (error) {
      toast.error(error.message || `Unable to ${decision} this hotel.`)
    } finally {
      setActingHotelId(null)
    }
  }

  if (!isUserDataLoaded) {
    return <main className='px-6 py-24 text-center text-gray-600'>Checking administrator access...</main>
  }

  if (!isAdmin) {
    return <Navigate to='/' replace />
  }

  return (
    <main className='min-h-[70vh] px-4 pb-20 pt-32 md:px-16 lg:px-24 xl:px-32'>
      <h1 className='font-playfair text-4xl'>Hotel applications</h1>
      <p className='mt-2 text-gray-500'>Review new properties before they become visible and bookable.</p>

      {loading ? (
        <p className='mt-10 text-gray-600'>Loading applications...</p>
      ) : error ? (
        <p className='mt-10 text-red-600'>{error}</p>
      ) : hotels.length === 0 ? (
        <p className='mt-10 rounded-xl border border-gray-200 p-6 text-gray-600'>There are no pending hotel applications.</p>
      ) : (
        <div className='mt-8 grid gap-4'>
          {hotels.map((hotel) => (
            <article key={hotel._id} className='rounded-xl border border-gray-200 bg-white p-5 shadow-sm'>
              <div className='flex flex-wrap items-start justify-between gap-4'>
                <div>
                  <h2 className='font-playfair text-2xl'>{hotel.name}</h2>
                  <p className='mt-2 text-gray-700'>{hotel.address}, {hotel.city}</p>
                  <p className='mt-1 text-sm text-gray-600'>Contact: {hotel.contact}</p>
                  <p className='mt-1 text-sm text-gray-600'>
                    Applicant: {hotel.owner?.username || 'Unknown'}{hotel.owner?.email ? ` (${hotel.owner.email})` : ''}
                  </p>
                  <p className='mt-1 text-xs text-gray-500'>Submitted {new Date(hotel.createdAt).toLocaleString()}</p>
                </div>
                <div className='flex gap-2'>
                  <button
                    type='button'
                    disabled={actingHotelId === hotel._id}
                    onClick={() => reviewHotel(hotel._id, 'approve')}
                    className='rounded bg-green-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60'
                  >
                    Approve
                  </button>
                  <button
                    type='button'
                    disabled={actingHotelId === hotel._id}
                    onClick={() => reviewHotel(hotel._id, 'reject')}
                    className='rounded border border-red-300 px-4 py-2 text-sm font-medium text-red-700 disabled:opacity-60'
                  >
                    Reject
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default HotelApprovals
