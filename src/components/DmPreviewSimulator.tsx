import React, { useState } from 'react';
import { RefreshCw, CheckCircle2, ChevronLeft, Phone, Video, Info, Download, MessageCircle, ExternalLink } from 'lucide-react';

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
  // Simulator state: 1 (initial follow prompt), 2 (retry prompt if not following), 3 (follow confirmed -> instant PDF + WhatsApp invite)
  const [stage, setStage] = useState<number>(1);
  const [testedFollowFail, setTestedFollowFail] = useState(false);

  const resetSimulator = () => {
    setStage(1);
    setTestedFollowFail(false);
  };

  return (
    <div className="w-full max-w-sm mx-auto bg-black text-white rounded-[40px] p-3 shadow-2xl border-4 border-zinc-800 flex flex-col h-[650px] select-none font-sans">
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

        {/* Step 1: Follow Gate Message Card with Buttons */}
        <div className="flex items-end gap-1.5 max-w-[90%]">
          <div className="w-6 h-6 rounded-full bg-zinc-700 flex-shrink-0 flex items-center justify-center text-[10px]">
            {creatorUsername.charAt(0).toUpperCase()}
          </div>
          <div className="bg-zinc-800 rounded-2xl rounded-bl-sm overflow-hidden text-zinc-100 border border-zinc-700/60 shadow">
            <div className="p-3 whitespace-pre-wrap">
              {step1Text || "Hi there! To receive your PDF guide, please follow our profile first. Tap the button below once you've followed! 👇"}
            </div>
            <div className="border-t border-zinc-700/80 divide-y divide-zinc-700/80 text-center font-semibold text-[11px]">
              <div className="py-2 text-blue-400 bg-zinc-800/80">Visit Profile</div>
              <div className="py-2 text-zinc-200 bg-zinc-800/80">{step1Button || "I'm following ✅"}</div>
            </div>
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

        {/* Passed follow gate -> Instant PDF + WhatsApp Community Invite! */}
        {stage >= 3 && (
          <>
            <div className="flex justify-end">
              <div className="bg-purple-600 rounded-2xl rounded-br-sm px-3 py-1.5 text-white">
                {step1Button || "I'm following ✅"}
              </div>
            </div>

            {/* 1. Instant PDF Download Card */}
            <div className="flex items-end gap-1.5 max-w-[90%]">
              <div className="w-6 h-6 rounded-full bg-zinc-700 flex-shrink-0 flex items-center justify-center text-[10px]">
                {creatorUsername.charAt(0).toUpperCase()}
              </div>
              <div className="bg-zinc-800 rounded-2xl rounded-bl-sm overflow-hidden text-zinc-100 border border-zinc-700/60 shadow">
                <div className="p-3 whitespace-pre-wrap">
                  {step3Text || "You're all set! Here is your download link for the PDF guide. All the best for your future! 🚀"}
                </div>
                <div className="border-t border-zinc-700/80 p-2 bg-zinc-900/60">
                  <div className="w-full py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-center rounded-xl flex items-center justify-center gap-1.5 shadow">
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF 📥</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Soft Upsell: WhatsApp Community Card */}
            <div className="flex items-end gap-1.5 max-w-[90%]">
              <div className="w-6 h-6 rounded-full bg-zinc-700 flex-shrink-0 flex items-center justify-center text-[10px]">
                {creatorUsername.charAt(0).toUpperCase()}
              </div>
              <div className="bg-zinc-800 rounded-2xl rounded-bl-sm overflow-hidden text-zinc-100 border border-zinc-700/60 shadow">
                <div className="p-3 whitespace-pre-wrap">
                  {step2Text || "🎉 Please join our VIP WhatsApp Community for more free study material, model question papers, previous year papers, and exam updates!"}
                </div>
                <div className="border-t border-zinc-700/80 p-2 bg-zinc-900/60">
                  <div className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-center rounded-xl flex items-center justify-center gap-1.5 shadow">
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Join WhatsApp Group 🚀</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Simulator Interactive Quick Reply Action Buttons */}
      <div className="p-2.5 border-t border-zinc-800 bg-zinc-950/90 rounded-b-[30px] space-y-2">
        <div className="flex items-center justify-between text-[11px] text-zinc-400 px-1">
          <span className="font-medium text-purple-400">Simulation Controls:</span>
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
              className="py-2 px-2 text-[11px] bg-zinc-800 hover:bg-zinc-700 rounded-xl text-zinc-300 font-medium border border-zinc-700 transition text-center"
            >
              Simulate: Not Following
            </button>
            <button
              type="button"
              onClick={() => setStage(3)}
              className="py-2 px-2 text-[11px] bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 rounded-xl text-white font-medium shadow transition text-center"
            >
              Simulate: Tap {step1Button || "I'm following ✅"}
            </button>
          </div>
        )}

        {stage === 2 && (
          <button
            type="button"
            onClick={() => setStage(3)}
            className="w-full py-2 px-3 text-[11px] bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl text-white font-medium shadow text-center"
          >
            Now Follow & Tap: {step1Button || "I'm following ✅"}
          </button>
        )}

        {stage === 3 && (
          <div className="py-2 text-center text-xs font-semibold text-emerald-400 flex items-center justify-center gap-1.5 bg-emerald-950/40 border border-emerald-800/60 rounded-xl">
            <CheckCircle2 className="w-4 h-4" />
            <span>PDF Delivered + WhatsApp Invite Sent!</span>
          </div>
        )}
      </div>
    </div>
  );
};
