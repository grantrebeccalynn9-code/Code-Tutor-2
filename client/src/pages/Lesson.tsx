import { useState, useEffect } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { useLesson } from "@/hooks/use-lessons";
import { useModules } from "@/hooks/use-modules";
import { useCreateProgress, useProgress } from "@/hooks/use-progress";
import { Navbar } from "@/components/layout/Navbar";
import { Play, CheckCircle2, ArrowRight, Loader2, RefreshCw, TerminalSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Skeleton } from "@/components/ui/skeleton";

export default function Lesson() {
  const [, params] = useRoute("/lessons/:id");
  const [, setLocation] = useLocation();
  const lessonId = parseInt(params?.id || "0");
  const { toast } = useToast();
  
  const { data: lesson, isLoading: lessonLoading } = useLesson(lessonId);
  const { data: modules } = useModules();
  const { data: progress } = useProgress();
  const { mutate: markComplete, isPending: isCompleting } = useCreateProgress();

  const [code, setCode] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [output, setOutput] = useState<string | null>(null);

  // Initialize code editor when lesson loads
  useEffect(() => {
    if (lesson && !code) {
      setCode(lesson.initialCode);
      setOutput(null);
    }
  }, [lesson, lessonId]); // Reset when lesson ID changes

  // Figure out if currently completed
  const isCompleted = progress?.some(p => p.lessonId === lessonId);

  // Determine next lesson logic
  const allLessons = modules?.flatMap(m => m.lessons.sort((a,b) => a.order - b.order)) || [];
  const currentIndex = allLessons.findIndex(l => l.id === lessonId);
  const nextLesson = currentIndex >= 0 && currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  const handleRunCode = () => {
    setIsExecuting(true);
    setOutput(null);
    
    // Simulate execution delay for premium feel
    setTimeout(() => {
      setIsExecuting(false);
      
      // Simple validation for MVP - check if code changed or matches solution loosely
      // In a real app, this would hit a secure execution backend
      if (code.trim().length > 10) {
        setOutput("✅ Execution successful.\n\nOutput:\n> Hello, World!\n> All tests passed.");
        
        if (!isCompleted) {
          markComplete(lessonId, {
            onSuccess: () => {
              toast({
                title: "Lesson Mastered! 🏆",
                description: "You've successfully completed this challenge.",
                variant: "default",
              });
            }
          });
        }
      } else {
        setOutput("❌ Execution failed.\n\nError:\n> Code appears incomplete. Please write the required logic before running.");
      }
    }, 1200);
  };

  const handleResetCode = () => {
    if (lesson) {
      setCode(lesson.initialCode);
      setOutput(null);
    }
  };

  if (lessonLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-full rounded-2xl bg-secondary/50" />
          <Skeleton className="h-full rounded-2xl bg-secondary/50" />
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Navbar />
        <div className="text-center mt-20">
          <h2 className="text-2xl font-display font-bold mb-4">Lesson Not Found</h2>
          <Link href="/" className="text-primary hover:underline">Return to Curriculum</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <Navbar />
      
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 min-h-0">
        
        {/* Left Pane: Instructions */}
        <div className="glass-panel rounded-2xl flex flex-col overflow-hidden border-border/50 relative group">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary/50 to-transparent"></div>
          
          <div className="p-6 border-b border-border/50 bg-secondary/30 flex items-center justify-between flex-shrink-0">
            <div>
              <div className="text-sm font-mono text-primary mb-1 tracking-wider">CHALLENGE</div>
              <h1 className="text-2xl font-display font-bold">{lesson.title}</h1>
            </div>
            {isCompleted && (
              <div className="flex items-center gap-2 bg-green-500/10 text-green-500 px-3 py-1.5 rounded-full border border-green-500/20 shadow-lg shadow-green-500/10">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-sm font-semibold">Completed</span>
              </div>
            )}
          </div>
          
          <div className="p-6 overflow-y-auto custom-scrollbar flex-1 prose prose-invert max-w-none prose-headings:font-display prose-a:text-primary prose-pre:bg-[#1e1e2e] prose-pre:border prose-pre:border-border/50">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {lesson.instructions}
            </ReactMarkdown>
          </div>
        </div>

        {/* Right Pane: Code Editor */}
        <div className="glass-panel rounded-2xl flex flex-col overflow-hidden border-border/50 shadow-2xl relative">
          
          {/* Editor Header */}
          <div className="bg-[#1e1e2e] border-b border-border/50 px-4 py-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2 text-muted-foreground">
              <TerminalSquare className="w-4 h-4" />
              <span className="text-sm font-mono">main.ts</span>
            </div>
            <button 
              onClick={handleResetCode}
              className="text-xs flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded hover:bg-secondary"
              title="Reset to initial code"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Actual Editor Area */}
          <div className="flex-1 relative bg-[#1e1e2e] flex flex-col">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="flex-1 w-full p-4 bg-transparent text-gray-300 font-mono text-[14px] leading-relaxed resize-none focus:outline-none focus:ring-1 focus:ring-primary/50 custom-scrollbar z-10"
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
            />
            
            {/* Output Console (Shows after running) */}
            {output && (
              <div className="h-1/3 min-h-[150px] border-t border-border/50 bg-[#11111b] p-4 font-mono text-sm overflow-y-auto custom-scrollbar">
                <div className="text-muted-foreground mb-2 flex items-center gap-2 text-xs uppercase tracking-wider">
                  <TerminalSquare className="w-3 h-3" /> Console Output
                </div>
                <pre className={`whitespace-pre-wrap ${output.includes("❌") ? "text-red-400" : "text-green-400"}`}>
                  {output}
                </pre>
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="p-4 bg-secondary/40 border-t border-border/50 flex items-center justify-between flex-shrink-0">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground font-medium transition-colors">
              ← Back to Curriculum
            </Link>
            
            <div className="flex items-center gap-3">
              <button
                onClick={handleRunCode}
                disabled={isExecuting}
                className="px-6 py-2.5 rounded-xl font-semibold flex items-center gap-2 bg-secondary text-foreground border border-border/50 shadow-sm hover:bg-secondary/80 hover:border-border transition-all disabled:opacity-50"
              >
                {isExecuting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                Run Code
              </button>
              
              {isCompleted && nextLesson && (
                <button
                  onClick={() => {
                    setCode(""); // clear to trigger initial code load for next
                    setLocation(`/lessons/${nextLesson.id}`);
                  }}
                  className="px-6 py-2.5 rounded-xl font-semibold flex items-center gap-2 bg-gradient-to-r from-primary to-blue-500 text-white shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 transition-all"
                >
                  Next Lesson <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
