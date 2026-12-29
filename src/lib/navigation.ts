import {
  Activity,
  BarChart3,
  BookOpen,
  CalendarDays,
  Clock,
  Dumbbell,
  Droplets,
  Flame,
  HeartPulse,
  History,
  Home,
  Images,
  ListChecks,
  Moon,
  NotebookPen,
  Play,
  Ruler,
  Settings,
  Sparkles,
  TrendingUp,
  Trophy,
  User,
  Utensils,
  ChefHat,
  FileBarChart2,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  group: 'Training' | 'Fuel & Recovery' | 'Body & Progress' | 'Lifestyle & OS';
  mobilePrimary?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  // Group: Training
  { label: 'Dashboard', href: '/', icon: Home, group: 'Training', mobilePrimary: true },
  { label: "Today's Workout", href: '/today', icon: Flame, group: 'Training', mobilePrimary: true },
  { label: 'Live Tracker', href: '/workout', icon: Play, group: 'Training', mobilePrimary: true },
  { label: 'Weekly Plan', href: '/plan', icon: ListChecks, group: 'Training' },
  { label: 'Exercise Library', href: '/exercises', icon: BookOpen, group: 'Training' },
  { label: 'Workout History', href: '/history', icon: History, group: 'Training' },
  { label: 'Progressive Overload', href: '/overload', icon: TrendingUp, group: 'Training' },
  { label: 'Muscle Analytics', href: '/muscles', icon: Activity, group: 'Training' },

  // Group: Fuel & Recovery
  { label: 'Nutrition', href: '/nutrition', icon: Utensils, group: 'Fuel & Recovery', mobilePrimary: true },
  { label: 'Food Library', href: '/foods', icon: ChefHat, group: 'Fuel & Recovery' },
  { label: 'Meal Planner', href: '/meals', icon: Dumbbell, group: 'Fuel & Recovery' },
  { label: 'Water Tracker', href: '/water', icon: Droplets, group: 'Fuel & Recovery' },
  { label: 'Sleep Tracker', href: '/sleep', icon: Moon, group: 'Fuel & Recovery' },
  { label: 'Recovery Center', href: '/recovery', icon: HeartPulse, group: 'Fuel & Recovery' },

  // Group: Body & Progress
  { label: 'Measurements', href: '/measurements', icon: Ruler, group: 'Body & Progress' },
  { label: 'Gallery', href: '/gallery', icon: Images, group: 'Body & Progress' },
  { label: 'Personal Records', href: '/records', icon: Trophy, group: 'Body & Progress' },
  { label: 'Fitness Diary', href: '/diary', icon: NotebookPen, group: 'Body & Progress' },
  { label: 'Reports', href: '/reports', icon: FileBarChart2, group: 'Body & Progress' },
  { label: 'Competition 2028', href: '/competition', icon: BarChart3, group: 'Body & Progress' },

  // Group: Lifestyle & OS
  { label: 'Daily Routine', href: '/routine', icon: Clock, group: 'Lifestyle & OS' },
  { label: 'Calendar', href: '/calendar', icon: CalendarDays, group: 'Lifestyle & OS' },
  { label: 'AI Coach', href: '/coach', icon: Sparkles, group: 'Lifestyle & OS', mobilePrimary: true },
  { label: 'Private Profile', href: '/profile', icon: User, group: 'Lifestyle & OS' },
  { label: 'Settings', href: '/settings', icon: Settings, group: 'Lifestyle & OS' },
];

export const NAV_GROUPS: Array<NavItem['group']> = [
  'Training',
  'Fuel & Recovery',
  'Body & Progress',
  'Lifestyle & OS',
];
