"use client";
import React, { useRef, useState } from "react";
import api from "@/lib/axios";

// Maximum file size: 6MB in bytes
const MAX_FILE_SIZE = 6 * 1024 * 1024;

export default function ImageUploader({ onImageUpload }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
      alert(`File is too large (${fileSizeMB} MB). Maximum allowed size is 6 MB.`);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploading(true);

      const response = await api.post(
        "/api/v1/uploaded",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const imageUrl = response?.data?.data?.url;
      if (imageUrl) {
        setPreview(imageUrl);
        onImageUpload(imageUrl); // Send image URL to parent
      }
    } catch (error) {
      console.error("Upload failed", error);
      alert("Image upload failed");
    } finally {
      setUploading(false);

      // Clear file input to allow re-selecting the same file
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className="w-[80px] h-[80px] border border-dashed border-blue-500 rounded flex items-center justify-center cursor-pointer"
        onClick={() => inputRef.current.click()}
      >
        {uploading ? (
          <span className="text-sm text-blue-500 animate-pulse">Uploading...</span>
        ) : preview ? (
          <img src={preview} alt="Uploaded" className="w-full h-full object-cover rounded" />
        ) : (
          <span className="text-2xl text-gray-400">🖼️</span>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
      <span className="text-xs text-gray-500">Max 6MB</span>
    </div>
  );
}
