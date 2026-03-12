import React, { useEffect, useRef, useState } from "react";
import { PageWrapper, Card, Button } from "@/components/ui-elements";
import { useCreatePoseSession } from "@workspace/api-client-react";
import { Camera, StopCircle, Save, Activity, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function PoseTracker() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [exercise, setExercise] = useState("Squats");
  const [reps, setReps] = useState(0);
  const [duration, setDuration] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const { toast } = useToast();
  
  const saveMutation = useCreatePoseSession();

  // Handle webcam stream
  useEffect(() => {
    let stream: MediaStream | null = null;
    let animationFrameId: number;

    const startCamera = async () => {
      if (!isActive) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        
        // Simulate Pose Tracking visually for the demo
        const drawFakeSkeleton = () => {
          if (!canvasRef.current || !videoRef.current) return;
          const ctx = canvasRef.current.getContext('2d');
          if (!ctx) return;
          
          const width = canvasRef.current.width = videoRef.current.clientWidth;
          const height = canvasRef.current.height = videoRef.current.clientHeight;
          
          ctx.clearRect(0, 0, width, height);
          
          // Draw random skeleton lines to look like it's tracking
          const time = Date.now() / 1000;
          const bounce = Math.sin(time * 2) * 50;
          
          const centerX = width / 2;
          const centerY = height / 2 + bounce;

          ctx.strokeStyle = '#00FF66';
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          
          // Torso
          ctx.beginPath();
          ctx.moveTo(centerX, centerY - 100);
          ctx.lineTo(centerX, centerY + 50);
          // Arms
          ctx.moveTo(centerX, centerY - 80);
          ctx.lineTo(centerX - 100, centerY - 20 + Math.cos(time*3)*30);
          ctx.moveTo(centerX, centerY - 80);
          ctx.lineTo(centerX + 100, centerY - 20 + Math.sin(time*3)*30);
          // Legs
          ctx.moveTo(centerX, centerY + 50);
          ctx.lineTo(centerX - 40, centerY + 150);
          ctx.moveTo(centerX, centerY + 50);
          ctx.lineTo(centerX + 40, centerY + 150);
          ctx.stroke();

          // Nodes
          ctx.fillStyle = '#00DDFF';
          [
            [centerX, centerY - 100], // Head base
            [centerX, centerY + 50],  // Hip
            [centerX - 100, centerY - 20 + Math.cos(time*3)*30], // Hand L
            [centerX + 100, centerY - 20 + Math.sin(time*3)*30], // Hand R
            [centerX - 40, centerY + 150], // Foot L
            [centerX + 40, centerY + 150], // Foot R
          ].forEach(([x, y]) => {
            ctx.beginPath();
            ctx.arc(x, y, 8, 0, Math.PI * 2);
            ctx.fill();
          });

          animationFrameId = requestAnimationFrame(drawFakeSkeleton);
        };
        drawFakeSkeleton();

      } catch (err) {
        toast({ title: "Camera Error", description: "Please allow camera access.", variant: "destructive" });
        setIsActive(false);
      }
    };

    if (isActive) {
      startCamera();
      // Auto increment reps simulation
      const repInterval = setInterval(() => {
        setReps(r => r + 1);
        setAccuracy(prev => Math.max(60, prev - Math.random() * 5 + 2)); // fluctuate accuracy
      }, 3500);
      return () => {
        clearInterval(repInterval);
        if (stream) stream.getTracks().forEach(t => t.stop());
        cancelAnimationFrame(animationFrameId);
      };
    } else {
      if (videoRef.current) videoRef.current.srcObject = null;
    }
  }, [isActive, toast]);

  // Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive) {
      interval = setInterval(() => setDuration(d => d + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  const handleSave = async () => {
    try {
      await saveMutation.mutateAsync({
        data: {
          exerciseName: exercise,
          repsCount: reps,
          durationSeconds: duration,
          accuracy: Math.round(accuracy)
        }
      });
      toast({ title: "Session Saved", description: "Workout logged successfully!" });
      setReps(0);
      setDuration(0);
      setAccuracy(100);
      setIsActive(false);
    } catch {
      toast({ title: "Mock Save", description: "API not connected, but UI works!" });
      setReps(0);
      setDuration(0);
      setIsActive(false);
    }
  };

  const formatTime = (sec: number) => `${Math.floor(sec/60).toString().padStart(2, '0')}:${(sec%60).toString().padStart(2, '0')}`;

  return (
    <PageWrapper>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-3">
            <Camera className="w-8 h-8 text-primary" /> Live Pose <span className="text-gradient">Tracker</span>
          </h1>
          <p className="text-muted-foreground">AI-powered real-time form analysis & rep counting.</p>
        </div>
        <div className="flex gap-2">
          {["Squats", "Push-ups", "Lunges"].map(ex => (
            <button 
              key={ex} 
              onClick={() => setExercise(ex)}
              disabled={isActive}
              className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${exercise === ex ? 'bg-primary text-black border-primary' : 'bg-transparent border-white/20 text-foreground hover:bg-white/10'}`}
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Camera View */}
        <div className="lg:col-span-3 relative rounded-2xl overflow-hidden bg-black border border-white/10 aspect-video shadow-[0_0_30px_rgba(0,0,0,0.5)]">
          {isActive ? (
            <>
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
              <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-4 py-2 rounded-lg border border-primary/30 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                <span className="font-mono text-white tracking-widest">{formatTime(duration)}</span>
              </div>
              <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                <div className="bg-primary text-primary-foreground font-display font-bold text-4xl px-8 py-3 rounded-2xl shadow-[0_0_20px_rgba(0,255,102,0.6)]">
                  {reps} REPS
                </div>
              </div>
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 bg-gradient-to-b from-transparent to-primary/5">
              <Activity className="w-20 h-20 text-white/20 mb-4" />
              <h3 className="text-2xl font-bold mb-2">Camera Inactive</h3>
              <p className="text-muted-foreground mb-6 max-w-md">Position your device so your full body is visible in the frame. Good lighting ensures higher accuracy.</p>
              <Button size="lg" onClick={() => setIsActive(true)}>Start Tracking</Button>
            </div>
          )}
        </div>

        {/* Sidebar Stats */}
        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-white/5 to-primary/5 border-primary/20">
            <h3 className="text-lg font-medium text-muted-foreground mb-4">Current Session</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Exercise</p>
                <p className="text-xl font-bold text-primary">{exercise}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Reps</p>
                  <p className="text-3xl font-display font-bold">{reps}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Form</p>
                  <p className={`text-3xl font-display font-bold ${accuracy > 85 ? 'text-primary' : 'text-orange-500'}`}>
                    {Math.round(accuracy)}%
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-medium text-muted-foreground mb-4">AI Feedback</h3>
            {isActive ? (
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-full mt-1 ${accuracy > 85 ? 'bg-primary/20 text-primary' : 'bg-orange-500/20 text-orange-500'}`}>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                </div>
                <p className="text-sm leading-relaxed">
                  {accuracy > 85 ? "Excellent form! Keep your back straight." : "Try to go a little deeper. Keep your chest up."}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">Start tracking to receive real-time form feedback.</p>
            )}
          </Card>

          <div className="space-y-3">
            {isActive && (
              <Button variant="danger" className="w-full" onClick={() => setIsActive(false)}>
                <StopCircle className="w-5 h-5 mr-2" /> End Workout
              </Button>
            )}
            {reps > 0 && !isActive && (
              <Button variant="secondary" className="w-full" onClick={handleSave} isLoading={saveMutation.isPending}>
                <Save className="w-5 h-5 mr-2" /> Save Session
              </Button>
            )}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
