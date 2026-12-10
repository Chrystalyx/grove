import React, { useState, useRef } from 'react'
import { JitsiMeeting } from '@jitsi/react-sdk'
import {
  Video,
  Minimize2,
  Maximize2,
  PhoneOff,
  Copy,
  Check,
  PenTool,
  Loader2,
  ExternalLink,
} from 'lucide-react'

const DEFAULT_JITSI_DOMAIN = import.meta.env.VITE_JITSI_DOMAIN || 'meet.element.io'

/**
 * Renders a live Jitsi Meet video room inside the Virtual Office container.
 * Uses CSS layout switching (never unmounts the IFrame) so toggling between
 * Full Stage and Corner PiP keeps audio/video uninterrupted.
 */
export default function JitsiMeetingStage({
  meeting,
  selfUser,
  onLeave,
  onOpenWhiteboard,
}) {
  const [isMinimized, setIsMinimized] = useState(false)
  const [copied, setCopied] = useState(false)
  const apiRef = useRef(null)

  if (!meeting?.roomSlug) return null

  const domain = (meeting.domain || DEFAULT_JITSI_DOMAIN).replace(/^https?:\/\//, '').replace(/\/+$/, '')
  const joinUrl = `https://${domain}/${meeting.roomSlug}`

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard may be blocked in non-HTTPS contexts
    }
  }

  const handleHangup = () => {
    try {
      apiRef.current?.executeCommand?.('hangup')
    } catch {
      // Ignore if iframe is still initializing
    }
    onLeave?.()
  }

  return (
    <div
      className={`pointer-events-auto absolute z-40 flex flex-col rounded-2xl bg-[#121318] border border-white/14 shadow-[0_14px_45px_rgba(0,0,0,0.55)] overflow-hidden transition-all duration-200 ${
        isMinimized
          ? 'bottom-20 right-3.5 w-80 sm:w-96 h-56'
          : 'inset-3'
      }`}
    >
      {/* Top Meeting Bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#181a21] border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <Video className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold text-white truncate">
            {meeting.title || 'Virtual Meeting'}
          </span>
          {!isMinimized && (
            <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-white/8 text-[10px] text-zinc-400 font-mono truncate max-w-44">
              {domain}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {!isMinimized && (
            <>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/8 hover:bg-white/14 text-zinc-200 text-[11px] font-medium cursor-pointer transition-colors"
                title="Copy Jitsi invite link"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span className="hidden sm:inline">Copy link</span>
                  </>
                )}
              </button>

              <a
                href={joinUrl}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-zinc-300 hover:text-white transition-colors"
                title="Open in new tab"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              {onOpenWhiteboard && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMinimized(true)
                    onOpenWhiteboard()
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 text-[11px] font-medium cursor-pointer transition-colors"
                  title="Minimize meeting & open Shared Whiteboard"
                >
                  <PenTool className="w-3 h-3" />
                  <span className="hidden md:inline">Whiteboard</span>
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => setIsMinimized((prev) => !prev)}
            className="p-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-zinc-200 cursor-pointer transition-colors"
            title={isMinimized ? 'Perbesar layar meeting' : 'Perkecil ke mode PiP (tetap bisa jalan di peta)'}
            aria-label={isMinimized ? 'Expand meeting' : 'Minimize meeting'}
          >
            {isMinimized ? (
              <Maximize2 className="w-3.5 h-3.5" />
            ) : (
              <Minimize2 className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={handleHangup}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold cursor-pointer transition-colors"
            title="Leave meeting"
          >
            <PhoneOff className="w-3.5 h-3.5" />
            {!isMinimized && <span>Leave</span>}
          </button>
        </div>
      </div>

      {/* Live Jitsi Meet IFrame */}
      <div className="relative flex-1 min-h-0 bg-[#0d0e12]">
        <JitsiMeeting
          domain={domain}
          roomName={meeting.roomSlug}
          configOverwrite={{
            startWithAudioMuted: false,
            startWithVideoMuted: false,
            prejoinPageEnabled: false,
            disableDeepLinking: true,
            enableWelcomePage: false,
            disableThirdPartyRequests: true,
            subject: meeting.title || 'Grove Virtual Office Meeting',
          }}
          interfaceConfigOverwrite={{
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
            MOBILE_APP_PROMO: false,
            TOOLBAR_BUTTONS: [
              'microphone',
              'camera',
              'desktop',
              'chat',
              'raisehand',
              'participants-pane',
              'tileview',
              'settings',
              'hangup',
            ],
          }}
          userInfo={{
            displayName: selfUser?.name || selfUser?.username || 'Grove Member',
            email: selfUser?.email || '',
          }}
          onApiReady={(externalApi) => {
            apiRef.current = externalApi
          }}
          onReadyToClose={() => {
            onLeave?.()
          }}
          spinner={() => (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
              <span className="text-xs font-medium">
                Menghubungkan ke Jitsi ({domain})...
              </span>
            </div>
          )}
          getIFrameRef={(iframeRef) => {
            iframeRef.style.height = '100%'
            iframeRef.style.width = '100%'
            iframeRef.style.border = '0'
          }}
        />
      </div>
    </div>
  )
}
