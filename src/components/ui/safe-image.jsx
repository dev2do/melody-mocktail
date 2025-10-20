'use client'
import Image from 'next/image'
import { useState, useEffect } from 'react'

const SafeImage = ({ src, alt, fallback = "/images/img.png", className, ...props }) => {
  const [imgSrc, setImgSrc] = useState(src)
  const [hasError, setHasError] = useState(false)
  const [useRegularImg, setUseRegularImg] = useState(false)

  // Check if the hostname is likely configured
  const isConfiguredHostname = (url) => {
    if (!url) return false
    try {
      const hostname = new URL(url).hostname
      const configuredHosts = [
        'melodymocktail.blob.core.windows.net',
        'pub-0786be26acbd478dbbded4c3b5781870.r2.dev',
        'randomuser.me',
        'example.com'
      ]
      return configuredHosts.includes(hostname) || hostname === 'localhost'
    } catch {
      return false
    }
  }

  useEffect(() => {
    // Reset state when src changes
    setImgSrc(src)
    setHasError(false)
    
    if (src && !isConfiguredHostname(src)) {
      // For unknown hostnames, use regular img tag to avoid Next.js restrictions
      setUseRegularImg(true)
    } else {
      setUseRegularImg(false)
    }
  }, [src])

  const handleError = () => {
    if (!hasError) {
      setHasError(true)
      setImgSrc(fallback)
      setUseRegularImg(false) // Switch to Next.js Image for fallback
    }
  }

  // If no src provided, show fallback immediately
  if (!src) {
    return (
      <div className={`bg-gray-100 flex items-center justify-center ${className}`}>
        <div className="text-center">
          <div className="text-gray-400 mb-2">📷</div>
          <p className="text-gray-500 text-sm">No Image Available</p>
        </div>
      </div>
    )
  }

  // Use regular img tag for unknown hostnames
  if (useRegularImg) {
    // Extract fill prop and other Next.js specific props
    const { fill, priority, sizes, ...regularImgProps } = props
    
    return (
      <img
        src={imgSrc}
        alt={alt}
        className={className}
        onError={handleError}
        style={{ 
          objectFit: 'cover', 
          width: fill ? '100%' : props.width || '100%', 
          height: fill ? '100%' : props.height || '100%',
          position: fill ? 'absolute' : 'static',
          top: fill ? 0 : 'auto',
          left: fill ? 0 : 'auto'
        }}
        {...regularImgProps}
      />
    )
  }

  // Use Next.js Image for configured hostnames
  return (
    <Image
      src={imgSrc}
      alt={alt}
      className={className}
      onError={handleError}
      {...props}
    />
  )
}

export default SafeImage