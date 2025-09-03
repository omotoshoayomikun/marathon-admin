// src/Admin/pages/Room/AddRoom.jsx
import React, { useState } from 'react'
import { Input, TextArea } from '../../../components/form/Input'
import { RoundFileButton, Button } from '../../../components/form/Buttons'
import { Badges } from '../../../components/form/Badges'
import ImageComponent from '../../components/ImageComponent'
import Card from '../../../components/form/Card'
import { amenities } from '../../../utils/data'

function AddRoom() {
  const [values, setValues] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    amenities: [],
    images: [],
    videos: [],
    roomNum: []
  })

  const [roomNumValue, setRoomNumValue] = useState('')

  const inputs = [
    { id: 1, name: 'title', type: 'text', label: 'Title', placeholder: 'Room title (e.g. King Suite)' },
    { id: 2, name: 'category', type: 'text', label: 'Category', placeholder: 'Category (e.g. Deluxe)' },
    { id: 3, name: 'price', type: 'number', label: 'Price', placeholder: 'Price in Naira' },
  ]

  const handleInput = (e) => {
    const { name, value } = e.target
    setValues(prev => ({ ...prev, [name]: value }))
  }

  const toggleAmenity = (data) => {
    setValues(prev => {
      const exists = prev.amenities.some(a => a.id === data.id)
      return {
        ...prev,
        amenities: exists ? prev.amenities.filter(a => a.id !== data.id) : [...prev.amenities, data]
      }
    })
  }

  const handleAddImagesFile = (e) => {
    const selectedFiles = Array.from(e.target.files || [])
    if (selectedFiles.length === 0) return
    setValues(prev => ({ ...prev, images: [...prev.images, ...selectedFiles] }))
  }

  const handleAddRoomNum = () => {
    const trimmed = roomNumValue.trim()
    if (!trimmed) return
    setValues(prev => ({
      ...prev,
      roomNum: [...prev.roomNum, { id: Date.now(), roomNum: trimmed, unavailableDates: [] }]
    }))
    setRoomNumValue('')
  }

  const removeRoomNum = (id) => {
    setValues(prev => ({ ...prev, roomNum: prev.roomNum.filter(r => r.id !== id) }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // TODO: validate and send to backend
    console.log('Submitting room:', values)
    // Show a user-friendly success notification here in real app
  }

  return (
    <div className="px-4 py-8 w-full">
      <Card
        headTitle="Add Room Form"
        styles={{}} // keep Card props if Card uses them; layout handled by Tailwind below
      >
        <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto">
          {/* Title */}
          <div className="mb-6">
            <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
              Title
            </label>
            <Input
              id="title"
              name="title"
              type="text"
              placeholder="e.g. King Size Suite"
              value={values.title}
              onChange={handleInput}
            />
          </div>

          {/* Description */}
          <div className="mb-6">
            <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            {/* Use your TextArea component but ensure it's controlled via props */}
            <TextArea
              id="description"
              name="description"
              value={values.description}
              onChange={handleInput}
              placeholder="Describe the room, facilities, check-in/out rules..."
            />
          </div>

          {/* Category & Price (responsive: stacked on small, inline on md+) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-2">
                Category
              </label>
              <Input
                id="category"
                name="category"
                type="text"
                placeholder="e.g. Deluxe"
                value={values.category}
                onChange={handleInput}
              />
            </div>

            <div>
              <label htmlFor="price" className="block text-sm font-semibold text-gray-700 mb-2">
                Price
              </label>
              <Input
                id="price"
                name="price"
                type="number"
                placeholder="e.g. 50000"
                value={values.price}
                onChange={handleInput}
                min="0"
              />
            </div>
          </div>

          {/* Amenities */}
          <div className="mb-6">
            <div className="font-semibold text-gray-800 mb-3">Select Room Amenities</div>
            <div className="flex flex-wrap gap-2">
              {amenities.map((amenity) => {
                const selected = values.amenities.some(a => a.id === amenity.id)
                return (
                  <Badges
                    key={amenity.id}
                    data={amenity}
                    select={selected}
                    addAmenities={() => toggleAmenity(amenity)}
                    removeAmenities={() => toggleAmenity(amenity)}
                  />
                )
              })}
            </div>

            {values.amenities.length > 0 && (
              <div className="mt-4 text-sm text-gray-700">
                <span className="font-semibold mr-2">Amenities selected:</span>
                <span>{values.amenities.map(a => a.name).join(', ')}</span>
              </div>
            )}
          </div>

          {/* Room numbers */}
          <div className="mb-6">
            <div className="font-semibold text-gray-800 mb-3">Add Room Number</div>
            <div className="flex gap-2 items-center">
              <input
                type="text"
                className="border rounded px-3 py-2 w-28 text-sm"
                value={roomNumValue}
                onChange={(e) => setRoomNumValue(e.target.value)}
                placeholder="e.g. 101"
                aria-label="Room number"
              />
              <Button text="Add" handleClick={handleAddRoomNum} styles={{ padding: '8px' }} />
            </div>

            {values.roomNum.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2 items-center">
                <div className="font-semibold mr-2">Room Numbers Added:</div>
                <div className="flex flex-wrap gap-2">
                  {values.roomNum.map((r) => (
                    <div key={r.id} className="relative inline-flex items-center bg-gray-100 px-3 py-1 rounded">
                      <span className="text-sm">{r.roomNum}</span>
                      <button
                        type="button"
                        onClick={() => removeRoomNum(r.id)}
                        className="ml-2 -mr-2 w-6 h-6 flex items-center justify-center rounded-full bg-red-600 text-white text-xs"
                        aria-label={`Remove room ${r.roomNum}`}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* File upload (images) */}
          <div className="mb-6">
            <div className="font-semibold text-gray-800 mb-3">Room Images</div>
            {/* Keep using your RoundFileButton if it handles UI; otherwise file input fallback */}
            <div className="mb-4">
              <RoundFileButton handleAddImagesFile={handleAddImagesFile} />
            </div>

            {values.images.length > 0 && (
              <div className="mt-2 overflow-x-auto">
                <div className="flex gap-3">
                  <ImageComponent data={values} />
                </div>
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="mt-8 flex justify-center">
            <Button text="Submit Room" type="submit" />
          </div>
        </form>
      </Card>
    </div>
  )
}

export default AddRoom
