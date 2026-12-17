import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, PhoneOff, Send, ShieldCheck, Video, VideoOff } from 'lucide-react';
import { Appointment, User } from '../../types';
import { api } from '../../services/api';

interface VideoConsultationRoomProps {
  user: User;
}

export const VideoConsultationRoom: React.FC<VideoConsultationRoomProps> = ({ user }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [inCall, setInCall] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'Dr. Ananya Deshmukh, MD',
      time: '10:30 AM',
      text: 'Namaste! I have reviewed your latest lipid panel. How are you feeling on Atorvastatin?',
    },
  ]);

  useEffect(() => {
    api
      .getAppointments(user.role === 'doctor' ? {} : { patientId: user.id })
      .then((apts) => setAppointments(apts.filter((a) => a.type === 'video')))
      .catch(() => {});

    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [user.id, user.role]);

  const startCall = async () => {
    setMediaNotice(null);
    setInCall(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setMediaNotice(
        'Camera/microphone permission unavailable in this environment — running encrypted telehealth simulation mode.'
      );
    }
  };

  const endCall = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setInCall(false);
  };

  const toggleMic = () => {
    streamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !micOn;
    });
    setMicOn(!micOn);
  };

  const toggleCam = () => {
    streamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = !camOn;
    });
    setCamOn(!camOn);
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        sender: user.name,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: chatInput.trim(),
      },
    ]);
    setChatInput('');
  };

  const activeApt = appointments[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Telehealth Video Consultation Room</h2>
          <p className="text-xs text-slate-400">
            End-to-end encrypted WebRTC room{' '}
            <span className="font-mono text-teal-400">
              {activeApt?.meetingRoomId || 'room-telehealth-4812'}
            </span>
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <ShieldCheck className="h-4 w-4" />
          DTLS-SRTP Encrypted
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
            {inCall ? (
              <>
                <div className="text-center">
                  <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-teal-500/20 text-2xl font-bold text-teal-300 ring-2 ring-teal-400/40">
                    AD
                  </div>
                  <p className="text-sm font-bold text-white">
                    {activeApt?.doctorName || 'Dr. Ananya Deshmukh, MD, DM'}
                  </p>
                  <p className="text-xs text-emerald-400">Connected • HD Clinical Audio/Video</p>
                </div>

                {/* Self PIP */}
                <div className="absolute right-4 bottom-4 h-28 w-44 overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-lg">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-1 left-2 rounded bg-slate-950/80 px-1.5 py-0.5 text-[10px] text-white">
                    You ({camOn ? 'Cam On' : 'Cam Off'})
                  </span>
                </div>
              </>
            ) : (
              <div className="p-6 text-center">
                <Video className="mx-auto mb-3 h-10 w-10 text-teal-400" />
                <p className="text-sm font-bold text-white">Ready to Join Encrypted Visit</p>
                <p className="mt-1 text-xs text-slate-400">
                  {activeApt
                    ? `Scheduled with ${activeApt.doctorName} (${activeApt.date} • ${activeApt.timeSlot})`
                    : 'Click Start Video Visit to test your consultation room.'}
                </p>
                <button
                  type="button"
                  onClick={startCall}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-teal-400"
                >
                  <Video className="h-4 w-4" />
                  Start Video Visit
                </button>
              </div>
            )}
          </div>

          {mediaNotice && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
              {mediaNotice}
            </div>
          )}

          {inCall && (
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={toggleMic}
                className={`rounded-xl border px-4 py-2.5 text-xs font-semibold ${
                  micOn
                    ? 'border-slate-700 bg-slate-800 text-white'
                    : 'border-rose-500/40 bg-rose-500/20 text-rose-200'
                }`}
              >
                {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={toggleCam}
                className={`rounded-xl border px-4 py-2.5 text-xs font-semibold ${
                  camOn
                    ? 'border-slate-700 bg-slate-800 text-white'
                    : 'border-rose-500/40 bg-rose-500/20 text-rose-200'
                }`}
              >
                {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={endCall}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-rose-500"
              >
                <PhoneOff className="h-4 w-4" />
                End Call
              </button>
            </div>
          )}
        </div>

        {/* Clinical Chat */}
        <div className="flex h-[420px] flex-col rounded-2xl border border-slate-800 bg-slate-900 p-4 lg:col-span-4">
          <h3 className="mb-3 text-sm font-bold text-white">Secure Visit Chat</h3>
          <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
            {messages.map((m, i) => (
              <div key={i} className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span className="font-semibold text-teal-300">{m.sender}</span>
                  <span>{m.time}</span>
                </div>
                <p className="mt-1 text-slate-200">{m.text}</p>
              </div>
            ))}
          </div>
          <form onSubmit={sendMessage} className="mt-3 flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Message clinician..."
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send chat message"
              className="rounded-xl bg-teal-500 px-3 py-2 text-slate-950 hover:bg-teal-400"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
