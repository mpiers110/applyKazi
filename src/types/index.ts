export type Tone = 'professional' | 'enthusiastic' | 'concise' | 'creative' | 'formal';

// ── OpenRouter model types ──────────────────────────────────────────────────

export type ProviderSlug = 'google' | 'anthropic' | 'openai' | 'meta-llama' | 'mistralai';

export const PROVIDER_META: Record<ProviderSlug, { label: string; color: string; dim: string }> = {
  google: { label: 'Google Gemini', color: '#4285f4', dim: 'rgba(66,133,244,0.12)' },
  anthropic: { label: 'Anthropic', color: '#c8f06e', dim: 'rgba(200,240,110,0.12)' },
  openai: { label: 'OpenAI', color: '#10a37f', dim: 'rgba(16,163,127,0.12)' },
  'meta-llama': { label: 'Meta Llama', color: '#0866ff', dim: 'rgba(8,102,255,0.12)' },
  mistralai: { label: 'Mistral', color: '#ff7000', dim: 'rgba(255,112,0,0.12)' },
};

export const PROVIDER_SLUGS: ProviderSlug[] = [
  'google', 'anthropic', 'openai', 'meta-llama', 'mistralai',
];

export interface OpenRouterModel {
  id: string;           // e.g. "anthropic/claude-sonnet-4-5"
  name: string;         // e.g. "Claude Sonnet 4.5"
  context_length: number;
  pricing: { prompt: string; completion: string };
}

export interface Profile {
  name: string;
  role: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  resume: string;
  signature: string;
  extraInfo: string;
  openRouterKey: string;
  selectedModel: string;
  ejsPubKey: string;
  ejsService: string;
  ejsTemplate: string;
  ejsFromName: string;
}

export const DEFAULT_PROFILE: Profile = {
  name: '', role: '', email: '', phone: '',
  location: '', linkedin: '', resume: '',
  signature: '', extraInfo: '',
  openRouterKey: '',
  selectedModel: 'anthropic/claude-sonnet-4-5',
  ejsPubKey: '', ejsService: '', ejsTemplate: '', ejsFromName: '',
};

export type Page = 'email' | 'resume' | 'settings';

export interface ResumeContact {
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
}

export interface ResumeJob {
  title: string;
  company: string;
  dates: string;
  bullets: string[];
}

export interface ResumeEducation {
  degree: string;
  school: string;
  year: string;
}

export interface ResumeProject {
  name: string;
  description: string;
}

export interface ResumeData {
  name: string;
  tagline?: string;
  contact: ResumeContact;
  summary?: string;
  experience?: ResumeJob[];
  education?: ResumeEducation[];
  skills?: string[];
  certifications?: string[];
  projects?: ResumeProject[];
}

export const STORE_KEY = 'applyai_v3';