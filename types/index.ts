import { UserRole, PlanType, SubStatus, CreativeStatus, LeadStatus } from '@prisma/client';

// Extend NextAuth types
declare module 'next-auth' {
  interface Session {
    user: {
      id:    string;
      email: string;
      name:  string;
      image?: string;
      role:  UserRole;
    };
  }
  interface User {
    role: UserRole;
  }
}
declare module 'next-auth/jwt' {
  interface JWT {
    id:   string;
    role: UserRole;
  }
}

// API Response shapes
export interface ApiResponse<T = unknown> {
  data?:    T;
  error?:   string;
  message?: string;
}

// Dashboard stats
export interface DashboardStats {
  websiteVisits:    number;
  totalLeads:       number;
  newLeads:         number;
  monthlyAdSpend:   number;
  creativesApproved: number;
  creativesPending:  number;
  activeCampaigns:   number;
  conversionRate:    number;

  // Trend vs last month
  visitsTrend:  number;
  leadsTrend:   number;
  spendTrend:   number;
}

// Creative with client info
export interface CreativeWithClient {
  id:           string;
  title:        string;
  type:         string;
  status:       CreativeStatus;
  thumbnailUrl: string | null;
  fileUrl:      string | null;
  month:        number;
  year:         number;
  platform:     string[];
  createdAt:    Date;
  client?: {
    id:           string;
    businessName: string;
    businessSlug: string;
  };
}

// Lead with computed fields
export interface LeadWithAge {
  id:        string;
  name:      string;
  phone:     string | null;
  email:     string | null;
  message:   string | null;
  source:    string;
  status:    LeadStatus;
  notes:     string | null;
  createdAt: Date;
  updatedAt: Date;
  ageInDays: number;
}

// Subscription summary
export interface SubSummary {
  plan:              PlanType;
  status:            SubStatus;
  currentPeriodEnd:  Date | null;
  creativesPerMonth: number;
  videosPerMonth:    number;
  hasMetaAds:        boolean;
  hasLeadDashboard:  boolean;
  hasPrioritySupport: boolean;
}

// Onboarding form state
export interface OnboardingFormData {
  step1: {
    businessName:  string;
    category:      string;
    phone:         string;
    whatsappNumber: string;
    city:          string;
    state:         string;
  };
  step2: {
    description:    string;
    tagline:        string;
    targetAudience: string;
    usp:            string;
    primaryColor:   string;
    secondaryColor: string;
  };
  step3: {
    products: Array<{ name: string; description: string; price: string; }>;
  };
  step4: {
    marketingGoals:    string;
    monthlyAdBudget:   string;
    competitors:       string;
  };
}

// Admin client list item
export interface AdminClientItem {
  id:           string;
  businessName: string;
  businessSlug: string;
  category:     string;
  city:         string;
  createdAt:    Date;
  user: {
    email: string;
    name:  string;
    phone: string | null;
  };
  subscription: {
    plan:   PlanType;
    status: SubStatus;
  } | null;
  _count: {
    leads:     number;
    creatives: number;
    campaigns: number;
  };
}

// Chart data point
export interface ChartDataPoint {
  label: string;
  value: number;
  date?: string;
}
