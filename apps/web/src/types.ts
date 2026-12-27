export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  order: number;
  _count?: { lessons: number };
}

export interface LessonSummary {
  id: string;
  title: string;
  order: number;
  xpReward: number;
  videoUrl?: string | null;
  content?: string;
  quiz?: { questions: QuizQuestion[] } | null;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation?: string;
}

export interface CourseDetail extends Course {
  lessons: LessonSummary[];
}

export interface LessonFull {
  id: string;
  title: string;
  content: string;
  videoUrl: string | null;
  quiz: { questions: QuizQuestion[] } | null;
  xpReward: number;
  order: number;
  course: { id: string; slug: string; title: string; icon: string; color: string };
}

export interface ProgressRow {
  id: string;
  courseId: string;
  percentage: number;
  completedAt: string | null;
  course?: { slug: string; title: string };
}

export interface LessonProgressRow {
  id: string;
  lessonId: string;
  completed: boolean;
  completedAt: string | null;
}

export interface Profile {
  id: string;
  userId: string;
  level: number;
  xp: number;
  streak: number;
  lastLogin: string;
  lastLessonId?: string | null;
}

export interface Badge {
  id: string;
  badgeId: string;
  title: string;
  description: string;
  icon: string;
  earnedAt: string;
}

export interface BadgeDef {
  badgeId: string;
  title: string;
  description: string;
  icon: string;
}

export interface TypingResult {
  id: string;
  wpm: number;
  accuracy: number;
  level: number;
  createdAt: string;
}

export interface LeaderboardRow {
  rank: number;
  id: string;
  name: string;
  level: number;
  xp: number;
}

export interface TypingLeaderboardRow {
  rank: number;
  userId: string;
  name: string;
  level: number;
  bestWpm: number;
  bestAccuracy: number;
}

export interface CompleteLessonResponse {
  message: string;
  xpGained: number;
  xp: number;
  level: number;
  leveledUp: boolean;
  coursePercentage: number;
  newBadges: string[];
}
