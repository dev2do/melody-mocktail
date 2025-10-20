'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { X, Upload, Image as ImageIcon, Video, Eye, Loader2, Trash2, Play, GripVertical } from 'lucide-react';
import { toast } from 'react-toastify';
import Cookies from 'js-cookie';
import api from '@/lib/axios';  // Import the centralized API instance

// Draggable Image Component
function DraggableImageItem({ image, index, onRemove, onPreview, onDragStart, onDragEnd, onDragOver, onDrop, isDragOver, onMobileReorder }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [touchStartPos, setTouchStartPos] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  
  // Reset loading state when image changes
  useEffect(() => {
    setImageLoaded(false);
    setImageError(false);
  }, [image]);
  
  const getImageUrl = (item) => {
    let url = null;

    if (typeof item === 'string') {
      url = item;
    } else if (item && typeof item === 'object' && item.url) {
      url = item.url;
    }

    // Ensure URL is properly formatted
    if (url && url.trim() !== '') {
      // Remove any whitespace
      url = url.trim();

      // If URL is relative or doesn't start with http/https/blob, prepend the base URL from axios
      if (url.startsWith('/')) {
        return `${api.defaults.baseURL}${url}`;
      }

      // Handle URLs that might have encoding issues
      if (url.includes(' ') || url.includes('%20')) {
        url = encodeURI(url);
      }

      // Return as-is for absolute URLs (http/https/blob)
      return url;
    }

    return ;
  };

  const isUploading = (item) => {
    return typeof item === 'object' && item?.uploading;
  };

  // Mobile touch drag handlers with selective scroll prevention
  const handleTouchStart = (e) => {
    if (isUploading(image)) return;
    
    // Check if touch started on a button or interactive element
    const target = e.target;
    const isButton = target.tagName === 'BUTTON' || target.closest('button');
    const isInteractive = target.tagName === 'SVG' || target.closest('svg') || isButton;
    
    if (isInteractive) {
      // Don't interfere with button clicks
      return;
    }
    
    const touch = e.touches[0];
    setTouchStartPos({ 
      x: touch.clientX, 
      y: touch.clientY,
      timestamp: Date.now()
    });
    setIsDragging(false);
    
    // Only prevent default for drag area, not buttons
    e.preventDefault();
  };

  const handleTouchMove = (e) => {
    if (isUploading(image) || !touchStartPos) return;
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartPos.x;
    const deltaY = touch.clientY - touchStartPos.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    // Start dragging after moving 10px
    if (!isDragging && distance > 10) {
      setIsDragging(true);
      
      // Now prevent scrolling since we're definitely dragging
      e.preventDefault();
      e.stopPropagation();
      
      // Visual feedback
      e.currentTarget.style.opacity = '0.7';
      e.currentTarget.style.transform = 'scale(1.05)';
      e.currentTarget.style.zIndex = '999';
      e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.3)';
      
      // Disable page scrolling
      document.body.style.overflow = 'hidden';
    }
    
    // Only prevent scrolling once we're in drag mode
    if (isDragging) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleTouchEnd = (e) => {
    if (isUploading(image)) return;
    
    // Re-enable page scrolling
    document.body.style.overflow = '';
    
    const card = e.currentTarget;
    card.style.opacity = '';
    card.style.transform = '';
    card.style.zIndex = '';
    card.style.boxShadow = '';
    
    if (isDragging && touchStartPos) {
      // Only prevent default if we were actually dragging
      e.preventDefault();
      e.stopPropagation();
      
      const touch = e.changedTouches[0];
      
      // Find all elements at touch point
      const elements = document.elementsFromPoint(touch.clientX, touch.clientY);
      const targetCard = elements.find(el => 
        el.dataset && el.dataset.dragIndex && 
        parseInt(el.dataset.dragIndex) !== index
      );
      
      if (targetCard) {
        const targetIndex = parseInt(targetCard.dataset.dragIndex);
        console.log(`Mobile drag: Moving image from ${index} to ${targetIndex}`);
        
        // Call the mobile reorder function passed from parent
        if (onMobileReorder && targetIndex !== index) {
          onMobileReorder(index, targetIndex);
        }
      }
    }
    
    setTouchStartPos(null);
    setIsDragging(false);
  };

  return (
    <Card 
      className={`group overflow-hidden cursor-grab active:cursor-grabbing transition-all shadow-none ${
        isDragOver 
          ? 'bg-pink-50 border-[#FF6B85] border-2 border-dashed' 
          : 'bg-white border-gray-200'
      }`}
      style={{ touchAction: 'manipulation', userSelect: 'none', WebkitUserSelect: 'none' }}
      data-drag-index={index}
      draggable={!isUploading(image)}
      onDragStart={(e) => onDragStart(e, index)}
      onDragEnd={onDragEnd}
      onDragOver={(e) => onDragOver(e, index)}
      onDrop={(e) => onDrop(e, index)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative">
        <div className="aspect-square relative overflow-hidden">
          {(() => {
            const imageUrl = getImageUrl(image);
            
            if (imageUrl && imageUrl.trim() !== '') {
              return (
                <>
                  {/* Loading placeholder */}
                  {!imageLoaded && !imageError && (
                    <div className="absolute inset-0 w-full h-full bg-gray-100 flex items-center justify-center">
                      <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                    </div>
                  )}
                  
                  {/* Error placeholder */}
                  {imageError && (
                    <div className="absolute inset-0 w-full h-full bg-gray-200 flex items-center justify-center">
                      <ImageIcon className="w-8 h-8 text-gray-400" />
                    </div>
                  )}
                  
                  {/* Actual image */}
                  <img
                    src={imageUrl}
                    alt={`Property image ${index + 1}`}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ${
                      imageLoaded ? 'opacity-100' : 'opacity-0'
                    }`}
                    onLoad={() => {
                      setImageLoaded(true);
                      setImageError(false);
                    }}
                    onError={() => {
                      setImageError(true);
                      setImageLoaded(false);
                    }}
                  />
                </>
              );
            } else {
              return (
                <div className="absolute inset-0 w-full h-full bg-gray-200 flex items-center justify-center">
                  <ImageIcon className="w-8 h-8 text-gray-400" />
                </div>
              );
            }
          })()}

          {/* Top Action Buttons - Always visible on mobile, hover on desktop */}
          <div className="absolute top-1 right-1 sm:top-2 sm:right-2 flex gap-1 z-10 lg:opacity-0 lg:group-hover:opacity-100 lg:transition-all lg:duration-200">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPreview(getImageUrl(image));
              }}
              className="h-7 w-7 sm:h-8 sm:w-8 p-0 bg-white/95 hover:bg-white backdrop-blur-sm rounded flex items-center justify-center touch-manipulation"
              disabled={isUploading(image)}
            >
              <Eye className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(index);
              }}
              className="h-7 w-7 sm:h-8 sm:w-8 p-0 bg-red-500/95 hover:bg-red-600 backdrop-blur-sm rounded flex items-center justify-center touch-manipulation"
              disabled={isUploading(image)}
            >
              <X className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
            </button>
          </div>

          {/* Drag Handle - Always visible on mobile, hover on desktop */}
          {!isUploading(image) && (
            <div className="absolute top-1 left-1 sm:top-2 sm:left-2 z-10 lg:opacity-0 lg:group-hover:opacity-100 lg:transition-opacity">
              <div className="bg-black/60 rounded p-1 sm:p-1.5 backdrop-blur-sm touch-manipulation">
                <GripVertical className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
            </div>
          )}
          
          {/* Upload Progress Overlay */}
          {isUploading(image) && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <div className="text-center text-white">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                <p className="text-xs">Uploading...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

// Draggable Video Component
function DraggableVideoItem({ video, index, onRemove, onPreview, onDragStart, onDragEnd, onDragOver, onDrop, isDragOver, onMobileReorder }) {
  const [touchStartPos, setTouchStartPos] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const getVideoUrl = (item) => {
    return typeof item === 'string' ? item : item?.url;
  };

  const isUploading = (item) => {
    return typeof item === 'object' && item?.uploading;
  };

  // Mobile touch drag handlers with selective scroll prevention
  const handleTouchStart = (e) => {
    if (isUploading(video)) return;
    
    // Check if touch started on a button or interactive element
    const target = e.target;
    const isButton = target.tagName === 'BUTTON' || target.closest('button');
    const isInteractive = target.tagName === 'SVG' || target.closest('svg') || isButton;
    
    if (isInteractive) {
      // Don't interfere with button clicks
      return;
    }
    
    const touch = e.touches[0];
    setTouchStartPos({ 
      x: touch.clientX, 
      y: touch.clientY,
      timestamp: Date.now()
    });
    setIsDragging(false);
    
    // Only prevent default for drag area, not buttons
    e.preventDefault();
  };

  const handleTouchMove = (e) => {
    if (isUploading(video) || !touchStartPos) return;
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartPos.x;
    const deltaY = touch.clientY - touchStartPos.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    // Start dragging after moving 10px
    if (!isDragging && distance > 10) {
      setIsDragging(true);
      
      // Now prevent scrolling since we're definitely dragging
      e.preventDefault();
      e.stopPropagation();
      
      // Visual feedback
      e.currentTarget.style.opacity = '0.7';
      e.currentTarget.style.transform = 'scale(1.05)';
      e.currentTarget.style.zIndex = '999';
      e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.3)';
      
      // Disable page scrolling
      document.body.style.overflow = 'hidden';
    }
    
    // Only prevent scrolling once we're in drag mode
    if (isDragging) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleTouchEnd = (e) => {
    if (isUploading(video)) return;
    
    // Re-enable page scrolling
    document.body.style.overflow = '';
    
    const card = e.currentTarget;
    card.style.opacity = '';
    card.style.transform = '';
    card.style.zIndex = '';
    card.style.boxShadow = '';
    
    if (isDragging && touchStartPos) {
      // Only prevent default if we were actually dragging
      e.preventDefault();
      e.stopPropagation();
      
      const touch = e.changedTouches[0];
      
      // Find all elements at touch point
      const elements = document.elementsFromPoint(touch.clientX, touch.clientY);
      const targetCard = elements.find(el => 
        el.dataset && el.dataset.dragIndex && 
        parseInt(el.dataset.dragIndex) !== index
      );
      
      if (targetCard) {
        const targetIndex = parseInt(targetCard.dataset.dragIndex);
        console.log(`Mobile drag: Moving video from ${index} to ${targetIndex}`);
        
        // Call the mobile reorder function passed from parent
        if (onMobileReorder && targetIndex !== index) {
          onMobileReorder(index, targetIndex);
        }
      }
    }
    
    setTouchStartPos(null);
    setIsDragging(false);
  };

  return (
    <Card 
      className={`group overflow-hidden cursor-grab active:cursor-grabbing transition-all shadow-none ${
        isDragOver 
          ? 'bg-pink-50 border-[#FF6B85] border-2 border-dashed' 
          : 'bg-white border-gray-200'
      }`}
      style={{ touchAction: 'manipulation', userSelect: 'none', WebkitUserSelect: 'none' }}
      data-drag-index={index}
      draggable={!isUploading(video)}
      onDragStart={(e) => onDragStart(e, index)}
      onDragEnd={onDragEnd}
      onDragOver={(e) => onDragOver(e, index)}
      onDrop={(e) => onDrop(e, index)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative">
        <div className="aspect-video relative overflow-hidden bg-gray-100">
          {getVideoUrl(video) ? (
            <video
              src={getVideoUrl(video)}
              className="w-full h-full object-cover"
              preload="metadata"
              controls={false}
              muted
              onError={(e) => {
                console.error('Video load error:', getVideoUrl(video));
              }}
            />
          ) : (
            <div className="absolute inset-0 w-full h-full bg-gray-200 flex items-center justify-center">
              <Video className="w-8 h-8 text-gray-400" />
            </div>
          )}
          
          {/* Play Button Overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20">
            <Play className="w-5 h-5 sm:w-6 sm:h-6 text-white fill-current" />
          </div>
          
          {/* Top Action Buttons - Always visible on mobile, hover on desktop */}
          <div className="absolute top-1 right-1 sm:top-2 sm:right-2 flex gap-1 z-10 lg:opacity-0 lg:group-hover:opacity-100 lg:transition-all lg:duration-200">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPreview(getVideoUrl(video));
              }}
              className="h-7 w-7 sm:h-8 sm:w-8 p-0 bg-white/95 hover:bg-white backdrop-blur-sm rounded flex items-center justify-center touch-manipulation"
              disabled={isUploading(video)}
            >
              <Eye className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(index);
              }}
              className="h-7 w-7 sm:h-8 sm:w-8 p-0 bg-red-500/95 hover:bg-red-600 backdrop-blur-sm rounded flex items-center justify-center touch-manipulation"
              disabled={isUploading(video)}
            >
              <X className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
            </button>
          </div>
          
          {/* Drag Handle - Always visible on mobile, hover on desktop */}
          {!isUploading(video) && (
            <div className="absolute top-1 left-1 sm:top-2 sm:left-2 z-10 lg:opacity-0 lg:group-hover:opacity-100 lg:transition-opacity">
              <div className="bg-black/60 rounded p-1 sm:p-1.5 backdrop-blur-sm touch-manipulation">
                <GripVertical className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
            </div>
          )}
          
          {/* Upload Progress Overlay */}
          {isUploading(video) && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <div className="text-center text-white">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                <p className="text-xs">Uploading...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

// Maximum file size: 6MB in bytes
const MAX_FILE_SIZE = 6 * 1024 * 1024;

export default function EditMediaUpload({ formData, updateFormData }) {
  const [propertyImages, setPropertyImages] = useState(formData?.property_photos || []);
  const [propertyVideos, setPropertyVideos] = useState(formData?.property_videos || []);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  
  // Drag and drop state
  const [draggedImageIndex, setDraggedImageIndex] = useState(null);
  const [draggedVideoIndex, setDraggedVideoIndex] = useState(null);
  const [dragOverImageIndex, setDragOverImageIndex] = useState(null);
  const [dragOverVideoIndex, setDragOverVideoIndex] = useState(null);
  
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const token = Cookies.get("userToken");

  // Upload function for images and videos
  const UploadImage = async (filedata) => {
    try {
      console.log("filedata", filedata);
      const data = new FormData();
      data.append('file', filedata);

      const response = await api.post('/api/v1/uploaded', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        maxBodyLength: Infinity,
      });
      if (response.status === 200) {
        const resdata = response.data;
        const url = resdata.data.url;
        return url;
      }
    } catch (error) {
      console.log(error);
      toast.error(`File not uploaded: ${filedata.name}`, {
        position: "bottom-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
      });
      return null;
    }
  };

  // Initialize state from formData
  useEffect(() => {
    setPropertyImages(formData?.property_photos || []);
    setPropertyVideos(formData?.property_videos || []);
  }, [formData]);

  // Handle file selection and upload
  const handleFileSelect = async (files, type) => {
    const fileList = Array.from(files);
    setUploading(true);

    for (const file of fileList) {
      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
        toast.error(`File "${file.name}" is too large (${fileSizeMB} MB). Maximum allowed size is 6 MB.`);
        continue; // Skip this file and move to next
      }

      if (type === 'image' && file.type.startsWith('image/')) {
        // Create preview URL for immediate display
        const previewUrl = URL.createObjectURL(file);
        const tempId = Date.now() + Math.random();
        
        // Add temporary preview to state
        setPropertyImages(prev => [...prev, {
          id: tempId,
          url: previewUrl,
          name: file.name,
          uploading: true,
          isTemp: true
        }]);
        
        // Set upload progress
        setUploadProgress(prev => ({ ...prev, [tempId]: 0 }));
        
        // Upload the file
        const uploadedUrl = await UploadImage(file);
        
        if (uploadedUrl) {
          // Replace temp image with actual URL
          setPropertyImages(prev => {
            const updated = prev.filter(img => img.id !== tempId);
            const finalUrls = [...updated, uploadedUrl];
            updateFormData({ property_photos: finalUrls });
            return finalUrls;
          });
          setUploadProgress(prev => ({ ...prev, [tempId]: 100 }));
          toast.success(`Image uploaded successfully: ${file.name}`);
        } else {
          // Remove failed upload
          setPropertyImages(prev => prev.filter(img => img.id !== tempId));
        }
        
        // Clean up progress
        setTimeout(() => {
          setUploadProgress(prev => {
            const { [tempId]: removed, ...rest } = prev;
            return rest;
          });
          // Revoke object URL
          URL.revokeObjectURL(previewUrl);
        }, 2000);
        
      } else if (type === 'video' && file.type.startsWith('video/')) {
        // Create preview URL for videos
        const previewUrl = URL.createObjectURL(file);
        const tempId = Date.now() + Math.random();
        
        // Add temporary preview to state
        setPropertyVideos(prev => [...prev, {
          id: tempId,
          url: previewUrl,
          name: file.name,
          uploading: true,
          isTemp: true
        }]);
        
        // Set upload progress
        setUploadProgress(prev => ({ ...prev, [tempId]: 0 }));
        
        // Upload the file
        const uploadedUrl = await UploadImage(file);
        
        if (uploadedUrl) {
          // Replace temp video with actual URL
          setPropertyVideos(prev => {
            const updated = prev.filter(vid => vid.id !== tempId);
            const finalUrls = [...updated, uploadedUrl];
            updateFormData({ property_videos: finalUrls });
            return finalUrls;
          });
          setUploadProgress(prev => ({ ...prev, [tempId]: 100 }));
          toast.success(`Video uploaded successfully: ${file.name}`);
        } else {
          // Remove failed upload
          setPropertyVideos(prev => prev.filter(vid => vid.id !== tempId));
        }
        
        // Clean up progress
        setTimeout(() => {
          setUploadProgress(prev => {
            const { [tempId]: removed, ...rest } = prev;
            return rest;
          });
          // Revoke object URL
          URL.revokeObjectURL(previewUrl);
        }, 2000);
      }
    }

    setUploading(false);

    // Clear file input to allow re-selecting the same file
    if (type === 'image' && imageInputRef.current) {
      imageInputRef.current.value = '';
    } else if (type === 'video' && videoInputRef.current) {
      videoInputRef.current.value = '';
    }
  };

  // Handle drag and drop
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files);
      const imageFiles = files.filter(file => file.type.startsWith('image/'));
      // VIDEO UPLOAD DISABLED
      // const videoFiles = files.filter(file => file.type.startsWith('video/'));

      if (imageFiles.length > 0) handleFileSelect(imageFiles, 'image');
      // if (videoFiles.length > 0) handleFileSelect(videoFiles, 'video');
    }
  };

  // Remove media item
  const removeImage = (index) => {
    setPropertyImages(prev => {
      const item = prev[index];
      // Revoke object URL if it's a temp file
      if (item?.isTemp && item?.url) {
        URL.revokeObjectURL(item.url);
      }
      
      const updated = prev.filter((_, i) => i !== index);
      
      // Only update form data with actual URLs (not temp objects)
      const urlsOnly = updated.filter(item => typeof item === 'string');
      updateFormData({ property_photos: urlsOnly });
      return updated;
    });
  };
  
  // Preview handlers
  const handleImagePreview = (url) => {
    window.open(url, '_blank');
  };
  
  const handleVideoPreview = (url) => {
    window.open(url, '_blank');
  };

  const removeVideo = (index) => {
    setPropertyVideos(prev => {
      const item = prev[index];
      // Revoke object URL if it's a temp file
      if (item?.isTemp && item?.url) {
        URL.revokeObjectURL(item.url);
      }
      
      const updated = prev.filter((_, i) => i !== index);
      
      // Only update form data with actual URLs (not temp objects)
      const urlsOnly = updated.filter(item => typeof item === 'string');
      updateFormData({ property_videos: urlsOnly });
      return updated;
    });
  };

  // Image drag handlers
  const handleImageDragStart = (e, index) => {
    setDraggedImageIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleImageDragEnd = () => {
    setDraggedImageIndex(null);
    setDragOverImageIndex(null);
  };

  const handleImageDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverImageIndex(index);
  };

  const handleImageDrop = (e, dropIndex) => {
    e.preventDefault();
    if (draggedImageIndex !== null && draggedImageIndex !== dropIndex) {
      setPropertyImages(prevImages => {
        const newImages = [...prevImages];
        const draggedImage = newImages[draggedImageIndex];
        newImages.splice(draggedImageIndex, 1);
        newImages.splice(dropIndex, 0, draggedImage);
        
        // Update form data
        const urlsOnly = newImages.filter(item => typeof item === 'string');
        updateFormData({ property_photos: urlsOnly });
        return newImages;
      });
    }
    setDraggedImageIndex(null);
    setDragOverImageIndex(null);
  };

  // Video drag handlers
  const handleVideoDragStart = (e, index) => {
    setDraggedVideoIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleVideoDragEnd = () => {
    setDraggedVideoIndex(null);
    setDragOverVideoIndex(null);
  };

  const handleVideoDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverVideoIndex(index);
  };

  const handleVideoDrop = (e, dropIndex) => {
    e.preventDefault();
    if (draggedVideoIndex !== null && draggedVideoIndex !== dropIndex) {
      setPropertyVideos(prevVideos => {
        const newVideos = [...prevVideos];
        const draggedVideo = newVideos[draggedVideoIndex];
        newVideos.splice(draggedVideoIndex, 1);
        newVideos.splice(dropIndex, 0, draggedVideo);
        
        // Update form data
        const urlsOnly = newVideos.filter(item => typeof item === 'string');
        updateFormData({ property_videos: urlsOnly });
        return newVideos;
      });
    }
    setDraggedVideoIndex(null);
    setDragOverVideoIndex(null);
  };

  // Helper function to check if item is uploading
  const isUploading = (item) => {
    return typeof item === 'object' && item?.uploading;
  };

  // Mobile reorder functions
  const handleMobileImageReorder = (fromIndex, toIndex) => {
    console.log(`Mobile image reorder: ${fromIndex} -> ${toIndex}`);
    setPropertyImages(prevImages => {
      const newImages = [...prevImages];
      const draggedImage = newImages[fromIndex];
      newImages.splice(fromIndex, 1);
      newImages.splice(toIndex, 0, draggedImage);
      
      // Update form data with actual URLs only
      const urlsOnly = newImages.filter(item => typeof item === 'string');
      updateFormData({ property_photos: urlsOnly });
      
      console.log('Reordered images:', newImages);
      return newImages;
    });
  };

  const handleMobileVideoReorder = (fromIndex, toIndex) => {
    console.log(`Mobile video reorder: ${fromIndex} -> ${toIndex}`);
    setPropertyVideos(prevVideos => {
      const newVideos = [...prevVideos];
      const draggedVideo = newVideos[fromIndex];
      newVideos.splice(fromIndex, 1);
      newVideos.splice(toIndex, 0, draggedVideo);
      
      // Update form data with actual URLs only
      const urlsOnly = newVideos.filter(item => typeof item === 'string');
      updateFormData({ property_videos: urlsOnly });
      
      console.log('Reordered videos:', newVideos);
      return newVideos;
    });
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-medium text-gray-900 mb-3 sm:mb-4">Add Photos & Videos</h2>
      </div>

      {/* Upload Zone and Photo Tips in same row */}
      <div className="flex flex-col lg:flex-row gap-6 mb-6">
        {/* Upload Zone */}
        <div className="flex-1">
          <Card 
            className={`bg-white border-dashed border-gray-300 transition-colors h-full shadow-none ${
              dragActive ? 'border-[#FF6B85] bg-pink-50' : ''
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="p-4 sm:p-6 text-center space-y-3 sm:space-y-4 h-full flex flex-col justify-center">
              <Upload className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400" />
              <div>
                <p className="text-sm sm:text-base font-medium text-black mb-1">Drag and drop your files here</p>
                <p className="text-xs sm:text-sm text-gray-500">or click to browse</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mt-4 sm:mt-5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => imageInputRef.current?.click()}
                  className="flex items-center justify-center gap-2 bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200 w-full sm:w-auto"
                >
                  <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                  Select Images
                </Button>
                {/* VIDEO UPLOAD DISABLED */}
                {/* <Button
                  type="button"
                  variant="outline"
                  onClick={() => videoInputRef.current?.click()}
                  className="flex items-center justify-center gap-2 bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200 w-full sm:w-auto"
                >
                  <Video className="w-4 h-4 sm:w-5 sm:h-5" />
                  Select Videos
                </Button> */}
              </div>
              <p className="text-xs text-gray-500 mt-2 sm:mt-3">
                Supported formats: JPG, PNG, GIF (Max 6MB per file)
              </p>
            </div>
          </Card>
        </div>

        {/* Photo Tips */}
        <div className="flex-1">
          <Card className="p-4 bg-white border-gray-200 h-full shadow-none">
            <h4 className="text-base font-medium text-black mb-4">Photo Tips</h4>
            <div className="space-y-3 text-sm">
              <div className="flex gap-2">
                <span className="text-[#FF6B85] font-bold">•</span>
                <span className="text-black">Use high-resolution images (1024px+)</span>
              </div>
              <div className="flex gap-2">
                <span className="text-[#FF6B85] font-bold">•</span>
                <span className="text-black">Include all rooms and exterior views</span>
              </div>
              <div className="flex gap-2">
                <span className="text-[#FF6B85] font-bold">•</span>
                <span className="text-black">Ensure good lighting and clean spaces</span>
              </div>
              <div className="flex gap-2">
                <span className="text-[#FF6B85] font-bold">•</span>
                <span className="text-black">Keep videos under 6MB</span>
              </div>
              <div className="flex gap-2">
                <span className="text-[#FF6B85] font-bold">•</span>
                <span className="text-black">Drag and drop to reorder your photos</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Property Images */}
      {propertyImages.length > 0 && (
        <div className="mb-6">
          <h4 className="text-black font-medium text-base mb-4">Property Photos</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
            {propertyImages.map((image, index) => (
              <DraggableImageItem
                key={`image-${index}`}
                image={image}
                index={index}
                onRemove={removeImage}
                onPreview={handleImagePreview}
                onDragStart={handleImageDragStart}
                onDragEnd={handleImageDragEnd}
                onDragOver={handleImageDragOver}
                onDrop={handleImageDrop}
                onMobileReorder={handleMobileImageReorder}
                isDragOver={dragOverImageIndex === index}
              />
            ))}
          </div>
        </div>
      )}

      {/* VIDEO UPLOAD DISABLED */}
      {/* Property Videos */}
      {/* {propertyVideos.length > 0 && (
        <div className="mb-6">
          <h4 className="text-black font-medium text-base mb-4">Property Videos</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {propertyVideos.map((video, index) => (
              <DraggableVideoItem
                key={`video-${index}`}
                video={video}
                index={index}
                onRemove={removeVideo}
                onPreview={handleVideoPreview}
                onDragStart={handleVideoDragStart}
                onDragEnd={handleVideoDragEnd}
                onDragOver={handleVideoDragOver}
                onDrop={handleVideoDrop}
                onMobileReorder={handleMobileVideoReorder}
                isDragOver={dragOverVideoIndex === index}
              />
            ))}
          </div>
        </div>
      )} */}

      {/* Hidden file inputs */}
      <input
        ref={imageInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={(e) => handleFileSelect(e.target.files, 'image')}
        className="hidden"
      />
      {/* VIDEO UPLOAD DISABLED */}
      {/* <input
        ref={videoInputRef}
        type="file"
        multiple
        accept="video/*"
        onChange={(e) => handleFileSelect(e.target.files, 'video')}
        className="hidden"
      /> */}

      {/* Upload Status */}
      {(uploading || propertyImages.some(img => isUploading(img)) || propertyVideos.some(vid => isUploading(vid))) && (
        <Card className="p-3 sm:p-4 bg-blue-50 border-blue-200 shadow-none">
          <div className="flex items-center space-x-2 sm:space-x-3">
            <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin text-blue-600" />
            <div>
              <p className="text-sm sm:text-base font-medium text-blue-800">Uploading files...</p>
              <p className="text-xs sm:text-sm text-blue-600">Please wait while your files are being uploaded.</p>
            </div>
          </div>
        </Card>
      )}
     </div>
  );
}
