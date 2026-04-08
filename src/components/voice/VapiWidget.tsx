"use client";

import { vapi } from "@/lib/vapi";
import { useUser } from "@clerk/nextjs";
import { useEffect, useRef, useState } from "react";
import { Card } from "../ui/card";
import Image from "next/image";
import { Button } from "../ui/button";
import { Mic, MicOff, Phone } from "lucide-react";

function VapiWidget() {
  const [callActive, setCallActive] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [callEnded, setCallEnded] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [partialTranscript, setPartialTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showDebug, setShowDebug] = useState(false);
  const [micStatus, setMicStatus] = useState<"not-tested" | "granted" | "denied" | "no-device">("not-tested");
  const [envStatus, setEnvStatus] = useState({
    apiKey: !!process.env.NEXT_PUBLIC_VAPI_API_KEY,
    assistantId: !!process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID,
  });

  const { user, isLoaded } = useUser();
  const messageContainerRef = useRef<HTMLDivElement>(null);

  // auto-scroll for messages
  useEffect(() => {
    if (messageContainerRef.current) {
      messageContainerRef.current.scrollTop = messageContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // setup event listeners for VAPI
  useEffect(() => {
    const handleCallStart = () => {
      console.log("Call started");
      setConnecting(false);
      setCallActive(true);
      setCallEnded(false);
    };

    const handleCallEnd = () => {
      console.log("Call ended");
      setCallActive(false);
      setConnecting(false);
      setIsSpeaking(false);
      setCallEnded(true);
    };

    const handleSpeechStart = () => {
      console.log("AI started Speaking");
      setIsSpeaking(true);
    };

    const handleSpeechEnd = () => {
      console.log("AI stopped Speaking");
      setIsSpeaking(false);
    };

    const handleMessage = (message: any) => {
      console.log("Vapi Message Type:", message.type, message);
      if (message.type === "transcript") {
        if (message.transcriptType === "final") {
          const newMessage = { content: message.transcript, role: message.role };
          setMessages((prev) => [...prev, newMessage]);
          setPartialTranscript("");
        } else if (message.transcriptType === "partial") {
          setPartialTranscript(message.transcript);
        }
      }
    };

    const handleVolumeLevel = (level: number) => {
      setVolumeLevel(level);
    };

    const handleError = (error: any) => {
      console.error("Vapi Error details:", error);
      setError(error.message || "An error occurred with the voice assistant");
      setConnecting(false);
      setCallActive(false);
    };

    vapi
      .on("call-start", handleCallStart)
      .on("call-end", handleCallEnd)
      .on("speech-start", handleSpeechStart)
      .on("speech-end", handleSpeechEnd)
      .on("message", handleMessage)
      .on("error", handleError)
      .on("volume-level", handleVolumeLevel);

    // cleanup event listeners on unmount
    return () => {
      vapi
        .off("call-start", handleCallStart)
        .off("call-end", handleCallEnd)
        .off("speech-start", handleSpeechStart)
        .off("speech-end", handleSpeechEnd)
        .off("message", handleMessage)
        .off("error", handleError)
        .off("volume-level", handleVolumeLevel);
    };
  }, []);

  const toggleCall = async () => {
    if (callActive) vapi.stop();
    else {
      try {
        setConnecting(true);
        setMessages([]);
        setPartialTranscript("");
        setCallEnded(false);
        setError(null);

        await vapi.start(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID);
      } catch (error: any) {
        console.error("Failed to start call", error);
        setError(error.message || "Could not connect to voice assistant");
        setConnecting(false);
      }
    }
  };

  const testMicrophone = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicStatus("granted");
      // Stop the stream immediately after testing
      stream.getTracks().forEach((track) => track.stop());
    } catch (err: any) {
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setMicStatus("denied");
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        setMicStatus("no-device");
      } else {
        setError("Microphone error: " + err.message);
      }
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 flex flex-col overflow-hidden pb-20">
      {/* TITLE */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold font-mono">
          <span>Talk to Your </span>
          <span className="text-primary uppercase">AI Dental Assistant</span>
        </h1>
        <p className="text-muted-foreground mt-2">
          Have a voice conversation with our AI assistant for dental advice and guidance
        </p>
      </div>

      {/* VIDEO CALL AREA */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* AI ASSISTANT CARD */}

        <Card className="bg-card/90 backdrop-blur-sm border border-border overflow-hidden relative">
          <div className="aspect-video flex flex-col items-center justify-center p-6 relative">
            {/* AI VOICE ANIMATION */}
            <div
              className={`absolute inset-0 ${isSpeaking ? "opacity-30" : "opacity-0"
                } transition-opacity duration-300`}
            >
              {/* voice wave animation when speaking */}
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 flex justify-center items-center h-20">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`mx-1 h-16 w-1 bg-primary rounded-full ${isSpeaking ? "animate-sound-wave" : ""
                      }`}
                    style={{
                      animationDelay: `${i * 0.1}s`,
                      height: isSpeaking ? `${Math.random() * 50 + 20}%` : "5%",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* AI LOGO */}
            <div className="relative size-32 mb-4">
              <div
                className={`absolute inset-0 bg-primary opacity-10 rounded-full blur-lg ${isSpeaking ? "animate-pulse" : ""
                  }`}
              />

              <div className="relative w-full h-full rounded-full bg-card flex items-center justify-center border border-border overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-primary/5"></div>
                <Image
                  src="/logo.png"
                  alt="AI Dental Assistant"
                  width={80}
                  height={80}
                  className="w-20 h-20 object-contain"
                />
              </div>
            </div>

            <h2 className="text-xl font-bold text-foreground">DentWise AI</h2>
            <p className="text-sm text-muted-foreground mt-1">Dental Assistant</p>

            {/* SPEAKING INDICATOR */}
            <div
              className={`mt-4 flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-border ${isSpeaking ? "border-primary" : ""
                }`}
            >
              <div
                className={`w-2 h-2 rounded-full ${isSpeaking ? "bg-primary animate-pulse" : "bg-muted"
                  }`}
              />

              <span className="text-xs text-muted-foreground">
                {isSpeaking
                  ? "Speaking..."
                  : callActive
                    ? "Listening..."
                    : callEnded
                      ? "Call ended"
                      : "Waiting..."}
              </span>
            </div>
          </div>
        </Card>

        {/* USER CARD */}
        <Card className={`bg-card/90 backdrop-blur-sm border overflow-hidden relative`}>
          <div className="aspect-video flex flex-col items-center justify-center p-6 relative">
            {/* User Image & Volume Indicator */}
            <div className="relative size-32 mb-4">
              {/* Volume Ring */}
              {callActive && (
                <div
                  className="absolute inset-[-10px] rounded-full border-4 border-primary/30 transition-transform duration-75"
                  style={{
                    transform: `scale(${1 + volumeLevel * 2})`,
                    opacity: 0.2 + volumeLevel,
                  }}
                />
              )}

              <Image
                src={user?.imageUrl!}
                alt="User"
                width={128}
                height={128}
                className={`size-full object-cover rounded-full border-2 transition-colors duration-300 ${volumeLevel > 0.1 ? "border-primary shadow-[0_0_15px_rgba(var(--primary-rgb),0.5)]" : "border-transparent"
                  }`}
              />
            </div>

            <h2 className="text-xl font-bold text-foreground">You</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {user ? (user.firstName + " " + (user.lastName || "")).trim() : "Guest"}
            </p>

            {/* User Ready Text */}
            <div
              className={`mt-4 flex items-center gap-2 px-3 py-1 rounded-full bg-card border ${volumeLevel > 0.1 ? "border-primary" : ""
                }`}
            >
              <div
                className={`w-2 h-2 rounded-full ${callActive ? (volumeLevel > 0.05 ? "bg-primary animate-pulse" : "bg-green-500") : "bg-muted"
                  }`}
              />
              <span className="text-xs text-muted-foreground">
                {callActive ? (volumeLevel > 0.01 ? "Speaking..." : "Listening...") : "Ready"}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* DIAGNOSTICS & DEBUG (Toggled with a small button or visible when error) */}
      <div className="mb-6 flex flex-col items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          className="text-xs text-muted-foreground opacity-50 hover:opacity-100"
          onClick={() => setShowDebug(!showDebug)}
        >
          {showDebug ? "Hide Diagnostics" : "Show Diagnostics"}
        </Button>

        {showDebug && (
          <div className="w-full max-w-md bg-secondary/30 rounded-lg p-4 text-xs font-mono border border-border space-y-3">
            <div className="flex justify-between items-center">
              <span>SDK API Key:</span>
              <span className={envStatus.apiKey ? "text-green-500" : "text-destructive"}>
                {envStatus.apiKey ? "Found" : "Missing"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span>Assistant ID:</span>
              <span className={envStatus.assistantId ? "text-green-500" : "text-destructive"}>
                {envStatus.assistantId ? "Found" : "Missing"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span>Mic Permission:</span>
              <span
                className={
                  micStatus === "granted"
                    ? "text-green-500"
                    : micStatus === "denied"
                      ? "text-destructive"
                      : "text-muted-foreground"
                }
              >
                {micStatus}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full h-8 text-[10px]"
              onClick={testMicrophone}
            >
              Run Mic Test
            </Button>
            {!envStatus.assistantId && (
              <div className="text-[10px] text-destructive mt-2 leading-tight">
                Warning: Assistant ID is missing in .env. Please check your environment variables.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-lg text-center animate-in fade-in slide-in-from-top-2">
          {error}
        </div>
      )}

      {/* MESSAGE CONTAINER */}
      {messages.length > 0 && (
        <div
          ref={messageContainerRef}
          className="w-full bg-card/90 backdrop-blur-sm border border-border rounded-xl p-4 mb-8 h-64 overflow-y-auto transition-all duration-300 scroll-smooth"
        >
          <div className="space-y-3">
            {messages.map((msg, index) => (
              <div key={index} className="message-item animate-in fade-in duration-300">
                <div className="font-semibold text-xs text-muted-foreground mb-1">
                  {msg.role === "assistant" ? "DentWise AI" : "You"}:
                </div>
                <p className="text-foreground">{msg.content}</p>
              </div>
            ))}

            {/* Partial Transcript */}
            {partialTranscript && (
              <div className="message-item animate-in fade-in duration-300 opacity-70">
                <div className="font-semibold text-xs text-primary mb-1">You (typing...):</div>
                <p className="text-foreground italic">{partialTranscript}</p>
              </div>
            )}

            {callEnded && (
              <div className="message-item animate-in fade-in duration-300">
                <div className="font-semibold text-xs text-primary mb-1">System:</div>
                <p className="text-foreground">Call ended. Thank you for using DentWise AI!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CALL CONTROLS */}
      <div className="w-full flex flex-col items-center gap-3">
        {/* Microphone Button */}
        <button
          onClick={toggleCall}
          disabled={connecting || callEnded}
          className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg focus:outline-none focus:ring-4 ${callActive
            ? "bg-destructive hover:bg-destructive/90 focus:ring-destructive/30"
            : callEnded
              ? "bg-muted cursor-not-allowed"
              : connecting
                ? "bg-primary/80 cursor-wait"
                : "bg-primary hover:bg-primary/90 hover:scale-110 focus:ring-primary/30"
            }`}
          aria-label={callActive ? "End Call" : "Start Call"}
        >
          {/* Ping animation while connecting */}
          {connecting && (
            <span className="absolute inset-0 rounded-full animate-ping bg-primary/50 opacity-75" />
          )}
          {/* Pulse ring when active */}
          {callActive && (
            <span className="absolute inset-0 rounded-full animate-pulse bg-destructive/30 scale-125" />
          )}
          {callActive ? (
            <MicOff className="w-8 h-8 text-white relative z-10" />
          ) : callEnded ? (
            <Phone className="w-8 h-8 text-muted-foreground relative z-10" />
          ) : (
            <Mic className="w-8 h-8 text-white relative z-10" />
          )}
        </button>

        {/* Label below the button */}
        <span className="text-sm text-muted-foreground">
          {callActive
            ? "Tap to end call"
            : connecting
              ? "Connecting..."
              : callEnded
                ? "Call Ended"
                : "Tap microphone to start"}
        </span>
      </div>
    </div>
  );
}

export default VapiWidget;
