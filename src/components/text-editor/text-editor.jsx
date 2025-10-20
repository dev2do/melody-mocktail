"use client";

import React, { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import Underline from "@tiptap/extension-underline";
import Superscript from "@tiptap/extension-superscript";
import Subscript from "@tiptap/extension-subscript";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import MenuBar from "./menu-bar";

import { createLowlight } from "lowlight";
import js from "highlight.js/lib/languages/javascript";
import html from "highlight.js/lib/languages/xml";
import css from "highlight.js/lib/languages/css";

// 🧠 Setup syntax highlighting
const lowlight = createLowlight();
lowlight.register("js", js);
lowlight.register("html", html);
lowlight.register("css", css);

export default function RichTextEditor({ onChange, initialValue = "<p>Hello World! 🌎️</p>" }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        blockquote: {
          HTMLAttributes: {
            class:
              "border-l-4 border-gray-400 pl-4  italic text-gray-700 my-3",
          },
        },
        bulletList: {
          HTMLAttributes: { class: "list-disc ml-5" },
        },
        orderedList: {
          HTMLAttributes: { class: "list-decimal ml-5" },
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Highlight,
      Underline,
      Superscript,
      Subscript,

      Link.configure({
        openOnClick: true,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: {
          class: "text-blue-600 underline hover:text-blue-800 cursor-pointer",
          target: "_blank",
          rel: "noopener noreferrer",
        },
      }),

      Image.configure({
        HTMLAttributes: {
          class: " w-[100%] xl:w-[70%] h-[40vh] mx-auto rounded-md",
        },
      }),

      CodeBlockLowlight.configure({
        lowlight,
        defaultLanguage: "js",
        HTMLAttributes: {
          class:
            "bg-gray-800 text-gray-100 p-4 mb-10 rounded-md overflow-x-auto text-sm font-mono",
        },
      }),
    ],
    content: initialValue,
    editorProps: {
      attributes: {
        class:
          "bg-gray-100 border rounded-md max-h-[50vh] min-h-[200px] overflow-y-auto py-2 px-3 prose max-w-none focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      if (onChange) onChange(html);
    },
  });

  // Destroy editor on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      editor?.destroy();
    };
  }, [editor]);

  return (
    <div className="flex flex-col gap-3">
      <MenuBar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
