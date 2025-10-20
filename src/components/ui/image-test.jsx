'use client'
import SafeImage from './safe-image'

// This is a test component to verify image loading works
const ImageTest = () => {
  return (
    <div className="p-4 space-y-4">
      <h2 className="text-lg font-bold">Image Loading Test</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Test R2 image */}
        <div className="space-y-2">
          <p className="text-sm text-gray-600">R2 Image:</p>
          <div className="relative h-48 rounded-lg overflow-hidden">
            <SafeImage
              src="https://pub-0786be26acbd478dbbded4c3b5781870.r2.dev/c1cff09e-d559-4736-94c2-59c76853c81a.png"
              alt="Test R2 image"
              fill
              className="object-cover"
            />
          </div>
        </div>

        {/* Test RandomUser image */}
        <div className="space-y-2">
          <p className="text-sm text-gray-600">RandomUser Image:</p>
          <div className="relative h-48 rounded-lg overflow-hidden">
            <SafeImage
              src="https://randomuser.me/api/portraits/men/32.jpg"
              alt="Test user image"
              fill
              className="object-cover"
            />
          </div>
        </div>

        {/* Test fallback */}
        <div className="space-y-2">
          <p className="text-sm text-gray-600">Invalid URL (should show fallback):</p>
          <div className="relative h-48 rounded-lg overflow-hidden">
            <SafeImage
              src="https://invalid-url.com/nonexistent.jpg"
              alt="Invalid image"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ImageTest