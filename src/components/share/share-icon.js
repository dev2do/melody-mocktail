"use client";

import { useState, useEffect } from "react";
import { Share2, Copy, Check } from "lucide-react";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { toast } from "react-toastify";

// Custom hook for responsive detection
function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const media = window.matchMedia(query);
      setMatches(media.matches);

      const listener = (event) => setMatches(event.matches);
      media.addEventListener("change", listener);

      return () => media.removeEventListener("change", listener);
    }
  }, [query]);

  return matches;
}

export default function ShareIcon({
  shareUrl = "",
  title = "",
  shareText = "",
  className,
  ...props
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const isMobile = useMediaQuery("(max-width: 767px)");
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
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      toast.success("Link copied to clipboard!", {
        position: "bottom-center",
        autoClose: 2000,
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShareClick = (e) => {
    e.stopPropagation();
    setIsOpen(true);
  };

  const shareContent = isMobile ? (
    <div className="space-y-4">
      {shareText && (
        <p className="text-sm text-gray-600 text-center">{shareText}</p>
      )}
      <div className="flex flex-row items-center justify-between gap-3">
        <FacebookShareButton
          url={absoluteShareUrl}
          quote={title}
          className="flex justify-center"
        >
          <FacebookIcon size={36} round />
        </FacebookShareButton>
        <TwitterShareButton
          url={absoluteShareUrl}
          title={title}
          className="flex justify-center"
        >
          <TwitterIcon size={36} round />
        </TwitterShareButton>
        <WhatsappShareButton
          url={absoluteShareUrl}
          title={title}
          className="flex justify-center"
        >
          <WhatsappIcon size={36} round />
        </WhatsappShareButton>
        <LinkedinShareButton
          url={absoluteShareUrl}
          title={title}
          className="flex justify-center"
        >
          <LinkedinIcon size={36} round />
        </LinkedinShareButton>
        <EmailShareButton
          url={absoluteShareUrl}
          subject={title}
          className="flex justify-center"
        >
          <EmailIcon size={36} round />
        </EmailShareButton>
      </div>
      <Button
        onClick={handleCopyLink}
        variant="outline"
        className="w-full flex items-center justify-center gap-2 h-12 text-base cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="text-green-600 h-4 w-4" />
            Copied!
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            Copy Link
          </>
        )}
      </Button>
    </div>
  ) : (
    <div className="space-y-2">
      {shareText && <p className="text-sm text-gray-600 mb-2">{shareText}</p>}
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
        <FacebookShareButton
          url={absoluteShareUrl}
          quote={title}
          className="flex justify-center"
        >
          <FacebookIcon size={30} round />
        </FacebookShareButton>
        <TwitterShareButton
          url={absoluteShareUrl}
          title={title}
          className="flex justify-center"
        >
          <TwitterIcon size={30} round />
        </TwitterShareButton>
        <WhatsappShareButton
          url={absoluteShareUrl}
          title={title}
          className="flex justify-center"
        >
          <WhatsappIcon size={30} round />
        </WhatsappShareButton>
        <LinkedinShareButton
          url={absoluteShareUrl}
          title={title}
          className="flex justify-center"
        >
          <LinkedinIcon size={30} round />
        </LinkedinShareButton>
        <EmailShareButton
          url={absoluteShareUrl}
          subject={title}
          className="flex justify-center"
        >
          <EmailIcon size={30} round />
        </EmailShareButton>
      </div>
      <div className="border-t pt-3">
        <Button
          onClick={handleCopyLink}
          variant="outline"
          className={cn("w-full justify-center gap-2 cursor-pointer", "h-10")}
        >
          {copied ? (
            <>
              <Check className="text-green-600 h-3 w-3" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 cursor-pointer" />
              Copy Link
            </>
          )}
        </Button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <>
        <Button
          size="icon"
          variant="ghost"
          className={cn(
            "bg-white/90 hover:bg-white size-6 p-1 border-1 cursor-pointer",
            className
          )}
          onClick={handleShareClick}
          {...props}
        >
          <Share2 className="h-3 w-3" />
          <span className="sr-only">Share property</span>
        </Button>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent className="sm:max-w-md bottom-0 top-auto translate-y-0 data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom rounded-t-lg rounded-b-none border-t border-l-0 border-r-0 border-b-0">
            <DialogHeader>
              <DialogTitle className="text-center">Share Property</DialogTitle>
            </DialogHeader>
            {shareContent}
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          className={cn(
            "bg-white/90 hover:bg-white size-6 p-1 border-1 cursor-pointer",
            className
          )}
          onClick={handleShareClick}
          {...props}
        >
          <Share2 className="h-3 w-3" />
          <span className="sr-only">Share property</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-50 p-4" align="end">
        <div className="space-y-2">
          <h4 className="font-medium text-sm mb-3">Share this property</h4>
          {shareContent}
        </div>
      </PopoverContent>
    </Popover>
  );
}
