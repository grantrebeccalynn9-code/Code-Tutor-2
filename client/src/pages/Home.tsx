import { useModules } from "@/hooks/use-modules";
import { useProgress } from "@/hooks/use-progress";
import { Navbar } from "@/components/layout/Navbar";
import { Link } from "wouter";
import { BookOpen, CheckCircle2, ChevronRight, Code, Trophy, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: modules, isLoading: modulesLoading } = useModules();
  const { data: progress, isLoading: progressLoading } = useProgress();

  const completedLessonIds = new Set(progress?.map(p => p.lessonId) || []);

  // Calculate overall stats
  const totalLessons = modules?.reduce((acc, mod) => acc + (mod.lessons?.length || 0), 0) || 0;
  const completedCount = completedLessonIds.size;
  const progressPercentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-12 max-w-5xl">
        {/* Hero Section */}
        <section className="mb-16 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm font-medium mb-6">
              <Trophy className="w-4 h-4" />
              <span>University-Level Curriculum</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-display font-extrabold tracking-tight mb-4 text-glow">
              Ascend to <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Engineering Excellence</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8">
              Master software development through interactive, step-by-step challenges. Write real code, solve real problems, and track your ascent.
            </p>
          </div>
          
          {/* Progress Card */}
          {!modulesLoading && !progressLoading && (
            <div className="glass-panel p-6 rounded-2xl w-full md:w-80 flex-shrink-0 relative overflow-hidden">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-primary/20 blur-2xl rounded-full"></div>
              <h3 className="font-display font-semibold text-lg mb-2 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                Your Ascent
              </h3>
              <div className="flex items-end gap-2 mb-4">
                <span className="text-4xl font-display font-bold text-foreground">{progressPercentage}%</span>
                <span className="text-muted-foreground mb-1">completed</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-3 mb-2 overflow-hidden border border-border/50">
                <div 
                  className="bg-gradient-to-r from-primary to-blue-400 h-3 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                {completedCount} of {totalLessons} lessons mastered
              </p>
            </div>
          )}
        </section>

        {/* Curriculum Section */}
        <section>
          <h2 className="text-2xl font-display font-bold mb-8 flex items-center gap-2">
            <Code className="w-6 h-6 text-primary" />
            Curriculum Modules
          </h2>

          <div className="space-y-8">
            {modulesLoading ? (
              // Loading State
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="glass-panel rounded-2xl p-6">
                  <Skeleton className="h-8 w-1/3 mb-4 bg-secondary" />
                  <Skeleton className="h-4 w-2/3 mb-6 bg-secondary" />
                  <div className="space-y-3">
                    <Skeleton className="h-16 w-full rounded-xl bg-secondary" />
                    <Skeleton className="h-16 w-full rounded-xl bg-secondary" />
                  </div>
                </div>
              ))
            ) : modules?.length === 0 ? (
              <div className="text-center py-12 glass-panel rounded-2xl">
                <p className="text-muted-foreground">No modules available yet. Check back soon!</p>
              </div>
            ) : (
              // Modules List
              modules?.map((module, idx) => (
                <div key={module.id} className="glass-panel rounded-2xl overflow-hidden group border-border/50 hover:border-border transition-colors duration-300">
                  <div className="p-6 md:p-8 border-b border-border/50 bg-secondary/20">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-primary font-mono text-sm font-semibold tracking-wider">
                        MODULE {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="text-2xl font-display font-bold text-foreground mb-2">{module.title}</h3>
                    <p className="text-muted-foreground">{module.description}</p>
                  </div>
                  
                  <div className="p-4 md:p-6 bg-card/40">
                    <div className="space-y-3">
                      {module.lessons?.sort((a, b) => a.order - b.order).map((lesson, lessonIdx) => {
                        const isCompleted = completedLessonIds.has(lesson.id);
                        
                        return (
                          <Link 
                            key={lesson.id} 
                            href={`/lessons/${lesson.id}`}
                            className="block"
                          >
                            <div className="flex items-center justify-between p-4 rounded-xl bg-background border border-border/40 hover:border-primary/50 hover:bg-secondary/40 transition-all duration-200 group/lesson cursor-pointer hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5">
                              <div className="flex items-center gap-4">
                                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${
                                  isCompleted 
                                    ? "bg-green-500/10 border-green-500/30 text-green-500" 
                                    : "bg-secondary border-border text-muted-foreground group-hover/lesson:border-primary/30 group-hover/lesson:text-primary"
                                }`}>
                                  {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <span className="font-mono text-xs">{lessonIdx + 1}</span>}
                                </div>
                                <div>
                                  <h4 className={`font-semibold transition-colors ${isCompleted ? 'text-foreground' : 'text-foreground/90 group-hover/lesson:text-primary'}`}>
                                    {lesson.title}
                                  </h4>
                                </div>
                              </div>
                              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover/lesson:text-primary group-hover/lesson:translate-x-1 transition-all" />
                            </div>
                          </Link>
                        );
                      })}
                      
                      {(!module.lessons || module.lessons.length === 0) && (
                        <p className="text-sm text-muted-foreground italic px-4">Lessons coming soon...</p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
