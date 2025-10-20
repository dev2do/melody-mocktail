"use client";

import { Toggle } from "@radix-ui/react-toggle";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  List,
  ListOrdered,
  Strikethrough,
  Image as ImageIcon,
  Code2,
  Quote,
  Redo,
  Undo,
  Underline,
  Subscript,
  Superscript,
  Link as LinkIcon,
} from "lucide-react";

import React, { useRef, useState } from "react";
import api from "@/lib/axios";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import "./style.css";

// Maximum file size: 6MB in bytes
const MAX_FILE_SIZE = 6 * 1024 * 1024;

export default function MenuBar({ editor }) {
  const fileInputRef = useRef(null);
  const [linkInput, setLinkInput] = useState("");

  if (!editor) return null;

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
      alert(`Image is too large (${fileSizeMB} MB). Maximum allowed size is 6 MB.`);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post(
        "/api/v1/uploaded",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const imageUrl = res?.data?.data?.url;
      if (imageUrl) {
        editor.chain().focus().setImage({ src: imageUrl }).run();
      }
    } catch (error) {
      console.error("Image upload failed:", error);
      alert("Failed to upload image");
    } finally {
      // Clear file input to allow re-selecting the same file
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const menuItems = [
    {
      icon: <Undo className="size-4" />,
      onClick: () => editor.chain().focus().undo().run(),
      pressed: false,
    },
    {
      icon: <Redo className="size-4" />,
      onClick: () => editor.chain().focus().redo().run(),
      pressed: false,
    },
    {
      icon: <Heading1 className="size-4" />,
      onClick: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      pressed: editor.isActive("heading", { level: 1 }),
    },
    {
      icon: <Heading2 className="size-4" />,
      onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      pressed: editor.isActive("heading", { level: 2 }),
    },
    {
      icon: <Heading3 className="size-4" />,
      onClick: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      pressed: editor.isActive("heading", { level: 3 }),
    },
    {
      icon: <Bold className="size-4" />,
      onClick: () => editor.chain().focus().toggleBold().run(),
      pressed: editor.isActive("bold"),
    },
    {
      icon: <Italic className="size-4" />,
      onClick: () => editor.chain().focus().toggleItalic().run(),
      pressed: editor.isActive("italic"),
    },
    {
      icon: <Strikethrough className="size-4" />,
      onClick: () => editor.chain().focus().toggleStrike().run(),
      pressed: editor.isActive("strike"),
    },
    {
      icon: <Underline className="size-4" />,
      onClick: () => editor.chain().focus().toggleUnderline().run(),
      pressed: editor.isActive("underline"),
    },
    {
      icon: <Superscript className="size-4" />,
      onClick: () => editor.chain().focus().toggleSuperscript().run(),
      pressed: editor.isActive("superscript"),
    },
    {
      icon: <Subscript className="size-4" />,
      onClick: () => editor.chain().focus().toggleSubscript().run(),
      pressed: editor.isActive("subscript"),
    },
    {
      icon: <AlignLeft className="size-4" />,
      onClick: () => editor.chain().focus().setTextAlign("left").run(),
      pressed: editor.isActive({ textAlign: "left" }),
    },
    {
      icon: <AlignCenter className="size-4" />,
      onClick: () => editor.chain().focus().setTextAlign("center").run(),
      pressed: editor.isActive({ textAlign: "center" }),
    },
    {
      icon: <AlignRight className="size-4" />,
      onClick: () => editor.chain().focus().setTextAlign("right").run(),
      pressed: editor.isActive({ textAlign: "right" }),
    },
    {
      icon: <List className="size-4" />,
      onClick: () => editor.chain().focus().toggleBulletList().run(),
      pressed: editor.isActive("bulletList"),
    },
    {
      icon: <ListOrdered className="size-4" />,
      onClick: () => editor.chain().focus().toggleOrderedList().run(),
      pressed: editor.isActive("orderedList"),
    },
    {
      icon: <Quote className="size-4" />,
      onClick: () => editor.chain().focus().toggleBlockquote().run(),
      pressed: editor.isActive("blockquote"),
    },
    {
      icon: <Code2 className="size-4" />,
      onClick: () => editor.chain().focus().toggleCodeBlock().run(),
      pressed: editor.isActive("codeBlock"),
    },
    {
      icon: <Highlighter className="size-4" />,
      onClick: () => editor.chain().focus().toggleHighlight().run(),
      pressed: editor.isActive("highlight"),
    },
    {
      icon: <ImageIcon className="size-4" />,
      onClick: () => fileInputRef.current.click(),
      pressed: false,
    },
  ];

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleImageUpload}
        className="hidden"
      />
      <div className="border rounded-md flex flex-wrap xl:justify-between gap-2 py-3 px-4 mb-2 bg-white z-10 overflow-x-auto">
        {menuItems.map((item, index) => (
          <Toggle
            key={index}
            pressed={item.pressed}
            onClick={item.onClick}
            className={`rounded p-1 transition-all duration-200 ease-in-out ${
              item.pressed
                ? "bg-gray-400 border border-gray-900 cursor-pointer text-white scale-105"
                : "bg-gray-200 border border-gray-900 cursor-pointer text-black hover:scale-120 font-bold"
            }`}
          >
            {item.icon}
          </Toggle>
        ))}

        {/* Link icon with popover (separately handled) */}
        <Popover>
          <PopoverTrigger asChild>
            <Toggle
              pressed={editor.isActive("link")}
              className={`rounded p-1 transition-all duration-200 ease-in-out ${
                editor.isActive("link")
                  ? "bg-gray-400 border border-gray-900 cursor-pointer text-white scale-105"
                : "bg-gray-200 border border-gray-900 cursor-pointer text-black hover:scale-120 font-bold"
              }`}
            >
              <LinkIcon className="size-4" />
            </Toggle>
          </PopoverTrigger>
          <PopoverContent className="w-[250px] space-y-2 p-3 rounded-md shadow-md border">
            <input
              type="text"
              placeholder="Enter URL"
              value={linkInput}
              onChange={(e) => setLinkInput(e.target.value)}
              className="w-full px-3 py-1 border rounded-md text-sm"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  editor
                    .chain()
                    .focus()
                    .extendMarkRange("link")
                    .setLink({ href: linkInput })
                    .run();
                }}
                className="bg-gray-200 text-[#000000] px-3 py-1 cursor-pointer text-sm rounded-md hover:bg-gray-400"
              >
                Set Link
              </button>
              <button
                onClick={() => {
                  editor
                    .chain()
                    .focus()
                    .extendMarkRange("link")
                    .unsetLink()
                    .run();
                  setLinkInput("");
                }}
                className="bg-gray-200 text-gray-800 px-3 py-1 cursor-pointer text-sm rounded-md hover:bg-gray-400"
              >
                Unset
              </button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
