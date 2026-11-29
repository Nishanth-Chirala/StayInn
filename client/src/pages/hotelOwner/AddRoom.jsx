import React, { useState, useEffect } from 'react'
import Title from '../../components/Title';
import { assets } from '../../assets/assets';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const AddRoom = () => {

    const {axios, getToken} = useAppContext();

    const [images, setImages] = useState({
        1: null,
        2: null,
        3: null,
        4: null
    });

    const [hotels, setHotels] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetchingHotels, setFetchingHotels] = useState(true);

    const [inputs, setInputs] = useState({
        hotelId: '',
        roomType: '',
        pricePerNight: 0,
        discount: 0,
        maxGuests: 2,
        description: '',
        amenities: {
            'Free Wifi': false,
            'Free Breakfast': false,
            'Room Service': false,
            'Mountain View': false,
            'Pool Access': false
        }
    })

    // Fetch all hotels owned by the user
    useEffect(() => {
        const fetchHotels = async () => {
            try {
                const { data } = await axios.get('/api/hotels/', {headers: {Authorization: `Bearer ${await getToken()}`}})
                if (data.success) {
                    const approvedHotels = data.hotels.filter(hotel => hotel.status === "approved");
                    setHotels(approvedHotels);
                    if (approvedHotels.length > 0) {
                        setInputs(prev => ({...prev, hotelId: approvedHotels[0]._id}))
                    }
                } else {
                    toast.error(data.message || "Failed to fetch hotels");
                }
            } catch (error) {
                toast.error(error.message || "Error fetching hotels");
            } finally {
                setFetchingHotels(false);
            }
        }
        fetchHotels();
    }, [axios, getToken]);

    const onSubmitHandler = async (e) => {
      e.preventDefault();
      // Check if all inputs are filled
      if(!inputs.hotelId || !inputs.roomType || !inputs.pricePerNight || !inputs.amenities || !Object.values(images).some(image => image)) {
        toast.error("Please fill in all the details including selecting a hotel")
        return;
      }
      if (inputs.discount < 0 || inputs.discount > 100) {
        toast.error("Discount must be between 0 and 100")
        return;
      }
      if (!Number.isInteger(Number(inputs.maxGuests)) || Number(inputs.maxGuests) < 1) {
        toast.error("Guests must be a valid whole number greater than 0")
        return;
      }
      // If all data is available
      setLoading(true);

      try {
        const formData = new FormData()
        formData.append('hotelId', inputs.hotelId)
        formData.append('roomType', inputs.roomType)
        formData.append('pricePerNight', inputs.pricePerNight)
        formData.append('discount', inputs.discount)
        formData.append('maxGuests', inputs.maxGuests)
        formData.append('description', inputs.description)
        // Converting Amenities to Array & keeping only enabled Amenities
        const amenities = Object.keys(inputs.amenities).filter(key => inputs.amenities[key])
        // Apending the above amenities to form data
        formData.append('amenities', JSON.stringify(amenities))

        // Adding Images to FormData
        Object.keys(images).forEach((key) => {
          images[key] && formData.append('images', images[key])
        })

        // Making API calls to get the response data
        const { data } = await axios.post('/api/rooms/', formData, {headers: {Authorization: `Bearer ${await getToken()}`}})
        // Checking the data
        if(data.success){
          toast.success(data.message)
          // Clear the input fields - after data success
          setInputs({
            hotelId: inputs.hotelId,
            roomType: '',
            pricePerNight: 0,
            discount: 0,
            maxGuests: 2,
            description: '',
            amenities: {
              'Free Wifi': false,
              'Free Breakfast': false,
              'Room Service': false,
              'Mountain View': false,
              'Pool Access': false
            }
          })
          // Reseting the selected images
          setImages({1: null, 2: null, 3: null, 4: null})
        } else {
          toast.error(data.message)
        }

      } catch (error) {
        toast.error(error.message)
      } finally {
        setLoading(false);
      }
    }

  return (
    <form onSubmit={onSubmitHandler}>
      <Title align='left' font='outfit' title='Add Room' subTitle='Fill in the details carefully and acurate room details, pricing and amenities, to enhance the user booking experience.'/>
      
      {/* Hotel Selection */}
      {fetchingHotels ? (
        <p className='text-gray-600 mt-10'>Loading your hotels...</p>
      ) : hotels.length === 0 ? (
        <p className='text-red-600 mt-10'>No approved hotels are available for room creation yet.</p>
      ) : (
        <div></div>
      )}

      {/* Upload Area for Images  */}
      <p className='text-gray-800 mt-10'>Images</p>
      <div className='grid grid-cols-2 sm:flex gap-4 my-2 flex-wrap'>
        {Object.keys(images).map((key)=>(
            <label htmlFor={`roomImage${key}`} key={key}>
                <img className='max-h-13 cursor-pointer opacity-80'
                src={images[key] ? URL.createObjectURL(images[key]) : assets.uploadArea} alt="" />
                <input type="file" accept='image/*' id={`roomImage${key}`} hidden onChange={e=> setImages({...images, [key]: e.target.files[0]})}/>
            </label>
        ))}
      </div>

      <div className='w-full flex max-sm:flex-col sm:gap-4 mt-4'>
        <div className='flex-1 max-w-48'>
            <p className='text-gray-800 mt-4'>Select Hotel</p>
            <select value={inputs.hotelId} onChange={e=> setInputs({...inputs, hotelId: e.target.value})} 
            className='border opacity-70 border-gray-300 mt-1 rounded p-2 w-full'>
                <option value="">Select Hotel</option>
                {hotels.map((hotel) => (
                    <option key={hotel._id} value={hotel._id}>{hotel.name}</option>
                ))}
            </select>
        </div>
        <div className='flex-1 max-w-48'>
            <p className='text-gray-800 mt-4'>Room Type</p>
            <select value={inputs.roomType} onChange={e=> setInputs({...inputs, roomType: e.target.value})} 
            className='border opacity-70 border-gray-300 mt-1 rounded p-2 w-full'>
                <option value="">Select Room Type</option>
                <option value="Single Bed">Single Bed</option>
                <option value="Double Bed">Double Bed</option>
                <option value="Luxury Room">Luxury Room</option>
                <option value="Family Suite">Family Suite</option>
            </select>
        </div>
        <div>
            <p className='mt-4 text-gray-800'>
                Price <span className='text-xs'>/night</span>
            </p>
            <input type="number" placeholder='0' className='border border-gray-300 mt-1 rounded p-2 w-24' value={inputs.pricePerNight} onChange={e=> setInputs({...inputs, pricePerNight: e.target.value})}/>
        </div>
        <div>
            <p className='mt-4 text-gray-800'>
                Discount <span className='text-xs'>(% off)</span>
            </p>
            <input type="number" min={0} max={100} placeholder='0' className='border border-gray-300 mt-1 rounded p-2 w-24' value={inputs.discount} onChange={e=> setInputs({...inputs, discount: e.target.value})}/>
        </div>
        <div>
            <p className='mt-4 text-gray-800'>
                Max Guests
            </p>
            <input type="number" min={1} placeholder='2' className='border border-gray-300 mt-1 rounded p-2 w-24' value={inputs.maxGuests} onChange={e=> setInputs({...inputs, maxGuests: e.target.value})}/>
        </div>
      </div>

      <div className='mt-4'>
        <p className='text-gray-800'>Description</p>
        <textarea value={inputs.description} onChange={e => setInputs({...inputs, description: e.target.value})} rows={4} placeholder='Describe the room and stay experience' className='border border-gray-300 mt-1 rounded p-2 w-full max-w-xl' />
      </div>

      <p className='text-gray-800 mt-4'>Amenities</p>
      <div className='flex flex-col flex-wrap mt-1 text-gray-400 max-w-sm'>
        {Object.keys(inputs.amenities).map((amenity, index)=>(
            <div key={index}>
                <input type="checkbox" id={`amenities${index+1}`} checked={inputs.amenities[amenity]} onChange={()=>setInputs({...inputs, amenities: {...inputs.amenities, [amenity] : !inputs.amenities[amenity]}})}/>
                <label htmlFor={`amenities${index+1}`}> {amenity}</label>
            </div>
        ))}
      </div>

      <button className='bg-primary text-white px-8 py-2 rounded mt-8 cursor-pointer' disabled={loading}>
        {loading ? 'Adding...' : "Add Room"}
      </button>

    </form>
  )
}

export default AddRoom
