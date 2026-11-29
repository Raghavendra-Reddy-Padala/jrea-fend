import React, { useState } from 'react';
import { RefreshCw, CheckCircle2, ChevronLeft, Phone, Video, Info } from 'lucide-react';

interface DmPreviewProps {
  creatorUsername?: string;
  creatorProfilePic?: string;
  step1Text: string;
  step1Button: string;
  step2Text: string;
  step2WhatsappLink: string;
  step2Button: string;
  step3Text: string;
  step3DriveLink: string;
  retryText: string;
}

export const DmPreviewSimulator: React.FC<DmPreviewProps> = ({
  creatorUsername = 'your_account',
  creatorProfilePic,
  step1Text,
  step1Button,
  step2Text,
  step2WhatsappLink,
  step2Button,
  step3Text,
  step3DriveLink,
  retryText,
}) => {
  // Simulator state: 1 (initial follow prompt), 2 (retry prompt), 3 (whatsapp prompt), 4 (completed with PDF)
  const [stage, setStage] = useState<number>(1);
  const [testedFollowFail, setTestedFollowFail] = useState(false);

  const resetSimulator = () => {
    setStage(1);
    setTestedFollowFail(false);
  };

  return (
    <div className="w-full max-w-sm mx-auto bg-black text-white rounded-[40px] p-3 shadow-2xl border-4 border-zinc-800 flex flex-col h-[640px] select-none font-sans">
      {/* Top Phone Notch / Dynamic Island */}
      <div className="w-full flex justify-center items-center py-1">
        <div className="w-24 h-4 bg-zinc-900 rounded-full"></div>
      </div>

      {/* Instagram DM Header */}
      <div className="flex items-center justify-between px-2 py-2 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <ChevronLeft className="w-6 h-6 text-white cursor-pointer" />
          <div className="relative">
            {creatorProfilePic ? (
              <img src={creatorProfilePic} alt="profile" className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-xs font-bold">
                {creatorUsername.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-black" />
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="font-semibold text-xs leading-none">@{creatorUsername}</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 fill-blue-500 text-white" />
            </div>
            <span className="text-[10px] text-zinc-400">Active now</span>
          </div>
        </div>
        <div className="flex items-center gap-3 text-zinc-300">
          <Phone className="w-4 h-4" />
          <Video className="w-4 h-4" />
          <Info className="w-4 h-4" />
        </div>
      </div>

      {/* DM Chat Scroll Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
        {/* Timestamp */}
        <div className="text-center text-[10px] text-zinc-500 py-1">Today 2:45 PM</div>

        {/* Step 1: Follow Gate Message */}
        <div className="flex items-end gap-1.5 max-w-[85%]">
          <div className="w-6 h-6 rounded-full bg-zinc-700 flex-shrink-0 flex items-center justify-center text-[10px]">
            {creatorUsername.charAt(0).toUpperCase()}
          </div>
          <div className="bg-zinc-800 rounded-2xl rounded-bl-sm px-3 py-2 text-zinc-100 whitespace-pre-wrap">
            {step1Text || "Hi! To get the PDF, please follow our account first. Tap the button once you're following!"}
          </div>
        </div>

        {/* User response or simulator tap */}
        {stage >= 2 && testedFollowFail && (
          <>
            <div className="flex justify-end">
              <div className="bg-purple-600 rounded-2xl rounded-br-sm px-3 py-1.5 text-white">
                {step1Button || "I'm following ✅"}
              </div>
            </div>
            {/* Retry prompt */}
            <div className="flex items-end gap-1.5 max-w-[85%]">
              <div className="w-6 h-6 rounded-full bg-zinc-700 flex-shrink-0 flex items-center justify-center text-[10px]">
                {creatorUsername.charAt(0).toUpperCase()}
              </div>
              <div className="bg-zinc-800 border border-amber-600/50 rounded-2xl rounded-bl-sm px-3 py-2 text-zinc-100 whitespace-pre-wrap">
                {retryText || "I can't see your follow yet! Please follow our account first, then tap again:"}
              </div>
            </div>
          </>
        )}

        {/* Passed follow gate -> Step 2 WhatsApp prompt */}
        {stage >= 3 && (
          <>
            <div className="flex justify-end">
              <div className="bg-purple-600 rounded-2xl rounded-br-sm px-3 py-1.5 text-white">
                {step1Button || "I'm following ✅"}
              </div>
            </div>
            <div className="flex items-end gap-1.5 max-w-[85%]">
              <div className="w-6 h-6 rounded-full bg-zinc-700 flex-shrink-0 flex items-center justify-center text-[10px]">
                {creatorUsername.charAt(0).toUpperCase()}
              </div>
              <div className="bg-zinc-800 rounded-2xl rounded-bl-sm px-3 py-2 text-zinc-100 space-y-2">
                <p className="whitespace-pre-wrap">
                  {step2Text || "Awesome! Step 2: Join our exclusive community group below:"}
                </p>
                <div className="bg-emerald-950/60 border border-emerald-600/40 rounded-lg p-2 text-emerald-300 text-[11px] break-all">
                  🔗 {step2WhatsappLink || 'https://chat.whatsapp.com/sample-invite-code'}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Step 3: PDF Delivered */}
        {stage >= 4 && (
          <>
            <div className="flex justify-end">
              <div className="bg-purple-600 rounded-2xl rounded-br-sm px-3 py-1.5 text-white">
                {step2Button || "I've joined ✅"}
              </div>
            </div>
            <div className="flex items-end gap-1.5 max-w-[85%]">
              <div className="w-6 h-6 rounded-full bg-zinc-700 flex-shrink-0 flex items-center justify-center text-[10px]">
                {creatorUsername.charAt(0).toUpperCase()}
              </div>
              <div className="bg-zinc-800 rounded-2xl rounded-bl-sm px-3 py-2 text-zinc-100 space-y-2">
                <p className="whitespace-pre-wrap">
                  {step3Text || "You're all set! Here is your download link. Enjoy!"}
                </p>
                <div className="bg-blue-950/60 border border-blue-600/40 rounded-lg p-2 text-blue-300 text-[11px] break-all">
                  📥 {step3DriveLink || 'https://drive.google.com/file/d/sample-pdf'}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Simulator Interactive Quick Reply Action Buttons */}
      <div className="p-2 border-t border-zinc-800 bg-zinc-950/90 rounded-b-[30px] space-y-2">
        <div className="flex items-center justify-between text-[11px] text-zinc-400 px-1">
          <span className="font-medium text-purple-400">Interactive Simulation:</span>
          <button
            type="button"
            onClick={resetSimulator}
            className="flex items-center gap-1 text-zinc-400 hover:text-white transition"
          >
            <RefreshCw className="w-3 h-3" /> Reset
          </button>
        </div>

        {stage === 1 && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setTestedFollowFail(true);
                setStage(2);
              }}
              className="py-2 px-2 text-[11px] bg-zinc-800 hover:bg-zinc-700 rounded-full text-zinc-300 font-medium border border-zinc-700 transition text-center"
            >
              Simulate: Not Following
            </button>
            <button
              type="button"
              onClick={() => setStage(3)}
              className="py-2 px-2 text-[11px] bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 rounded-full text-white font-medium shadow transition text-center"
            >
              {step1Button || "I'm following ✅"}
            </button>
          </div>
        )}

        {stage === 2 && (
          <button
            type="button"
            onClick={() => setStage(3)}
            className="w-full py-2 px-3 text-[11px] bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full text-white font-medium shadow text-center"
          >
            Now Follow & Tap: {step1Button || "I'm following ✅"}
          </button>
        )}

        {stage === 3 && (
          <button
            type="button"
            onClick={() => setStage(4)}
            className="w-full py-2 px-3 text-[11px] bg-gradient-to-r from-emerald-600 to-teal-600 rounded-full text-white font-medium shadow text-center"
          >
            {step2Button || "I've joined ✅"}
          </button>
        )}

        {stage === 4 && (
          <div className="py-2 text-center text-xs font-semibold text-emerald-400 flex items-center justify-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> Funnel Completed Successfully!
          </div>
        )}
      </div>
    </div>
  );
};
