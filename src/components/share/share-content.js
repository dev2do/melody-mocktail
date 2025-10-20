"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import {
  FacebookShareButton,
  TwitterShareButton,
  WhatsappShareButton,
  LinkedinShareButton,
  EmailShareButton,
  FacebookIcon,
  TwitterIcon,
  WhatsappIcon,
  LinkedinIcon,
  EmailIcon,
} from "react-share";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

export default function ShareContent({
  shareUrl = "",
  title = "",
  shareText = "",
  iconSize = 32,
  showCopyButton = true,
}) {
  const [copied, setCopied] = useState(false);

  // Prepend base URL from browser if shareUrl is relative
  const absoluteShareUrl = shareUrl.startsWith("http")
    ? shareUrl
    : `${
        typeof window !== "undefined" ? window.location.origin : ""
      }${shareUrl}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(absoluteShareUrl);
      setCopied(true);
      toast.success("Link copied to clipboard!", {
        position: "bottom-center",
        autoClose: 2000,
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = absoluteShareUrl;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        toast.success("Link copied to clipboard!", {
          position: "bottom-center",
          autoClose: 2000,
        });
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.log("error", err);
        toast.error("Failed to copy link", {
          position: "bottom-center",
          autoClose: 2000,
        });
      } finally {
        document.body.removeChild(textArea);
      }
    }
  };

  return (
    <div className="space-y-3">
      {shareText && (
        <p className="text-sm text-gray-600 text-center">{shareText}</p>
      )}

      {/* Social Media Share Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <FacebookShareButton
          url={absoluteShareUrl}
          quote={title}
          className="transition-transform hover:scale-110"
        >
          <FacebookIcon size={iconSize} round />
        </FacebookShareButton>

        <TwitterShareButton
          url={absoluteShareUrl}
          title={title}
          className="transition-transform hover:scale-110"
        >
          <TwitterIcon size={iconSize} round />
        </TwitterShareButton>

        <WhatsappShareButton
          url={absoluteShareUrl}
          title={title}
          className="transition-transform hover:scale-110"
        >
          <WhatsappIcon size={iconSize} round />
        </WhatsappShareButton>

        <LinkedinShareButton
          url={absoluteShareUrl}
          title={title}
          className="transition-transform hover:scale-110"
        >
          <LinkedinIcon size={iconSize} round />
        </LinkedinShareButton>

        <EmailShareButton
          url={absoluteShareUrl}
          subject={title}
          className="transition-transform hover:scale-110"
        >
          <EmailIcon size={iconSize} round />
        </EmailShareButton>
      </div>

      {/* Copy Link Button */}
      {showCopyButton && (
        <Button
          onClick={handleCopyLink}
          variant="outline"
          className="w-full flex items-center justify-center gap-2 h-10 cursor-pointer hover:bg-gray-50"
        >
          {copied ? (
            <>
              <Check className="text-green-600 h-4 w-4" />
              <span className="text-green-600">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copy Link
            </>
          )}
        </Button>
      )}
    </div>
  );
}
