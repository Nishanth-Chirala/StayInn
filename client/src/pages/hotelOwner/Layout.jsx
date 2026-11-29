import React, { useEffect } from 'react'
import Navbar from '../../components/hotelOwner/Navbar'
import Sidebar from '../../components/hotelOwner/Sidebar'
import { Outlet } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'

const Layout = () => {

  const {isOwner, isUserDataLoaded, navigate} = useAppContext();

  useEffect(() => {
    if(isUserDataLoaded && !isOwner){
      // Redirecting to homepage if User is not the Owner
      navigate('/')
    }
  },[isOwner, isUserDataLoaded, navigate])

  if (!isUserDataLoaded || !isOwner) {
    return <div className='p-8 text-center text-gray-600'>Checking owner access...</div>
  }

  return (
    <div className='flex flex-col h-screen'>
      <Navbar />
      <div className='flex h-full'>
        <Sidebar />
        <div className='flex-1 p-4 pt-10 md:px-10 h-full'>
            {/*all the children component */}
            <Outlet />                             
        </div>
      </div>
    </div>
  )
}

export default Layout
