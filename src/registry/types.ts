import type { ComponentType } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Image,
  FileText,
  Database,
  Type,
  FolderOpen,
  Palette,
  Film,
  Calculator,
  Wrench,
} from 'lucide-react';

export type CategoryId =
  | 'images'
  | 'pdf'
  | 'data'
  | 'text'
  | 'files'
  | 'design'
  | 'media'
  | 'utilities'
  | 'custom';

export type FileKind =
  | 'image'
  | 'svg'
  | 'pdf'
  | 'csv'
  | 'json'
  | 'markdown'
  | 'text'
  | 'archive'
  | 'audio'
  | 'video'
  | 'font'
  | 'any';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  description: string;
  icon: LucideIcon;
  accentClass: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'images',
    name: 'Images',
    description: 'Convert, compress, resize, scrub metadata, and edit images locally.',
    icon: Image,
    accentClass: 'text-sky-600 dark:text-sky-400 bg-sky-500/10',
  },
  {
    id: 'pdf',
    name: 'PDF',
    description: 'Merge, split, reorganize, render, and convert PDFs privately.',
    icon: FileText,
    accentClass: 'text-rose-600 dark:text-rose-400 bg-rose-500/10',
  },
  {
    id: 'data',
    name: 'Data',
    description: 'Explore, clean, profile, and convert CSV and JSON datasets.',
    icon: Database,
    accentClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
  },
  {
    id: 'text',
    name: 'Text',
    description: 'Clean, transform, analyze, and format plain text and Markdown.',
    icon: Type,
    accentClass: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
  },
  {
    id: 'files',
    name: 'Files',
    description: 'Archive, inspect magic bytes, verify hashes, and compare files.',
    icon: FolderOpen,
    accentClass: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10',
  },
  {
    id: 'design',
    name: 'Design',
    description: 'Colors, contrast, palettes, CSS, SVG, and typography utilities.',
    icon: Palette,
    accentClass: 'text-fuchsia-600 dark:text-fuchsia-400 bg-fuchsia-500/10',
  },
  {
    id: 'media',
    name: 'Media',
    description: 'Trim and inspect audio/video, extract frames, and record locally.',
    icon: Film,
    accentClass: 'text-orange-600 dark:text-orange-400 bg-orange-500/10',
  },
  {
    id: 'utilities',
    name: 'Utilities',
    description: 'Unit converters, QR codes, date/time tools, and calculators.',
    icon: Calculator,
    accentClass: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10',
  },
  {
    id: 'custom',
    name: 'Custom',
    description: 'Your own personal tools added via src/tools/custom/.',
    icon: Wrench,
    accentClass: 'text-slate-600 dark:text-slate-300 bg-slate-500/10',
  },
];

export interface ToolPreset {
  id: string;
  name: string;
  description?: string;
  keywords?: string[];
  values: Record<string, unknown>;
}

export interface ToolProps {
  initialFiles?: File[];
  initialPreset?: Record<string, unknown>;
  presetId?: string;
}

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  category: CategoryId;
  icon: LucideIcon;
  accepts?: FileKind[];
  multiple?: boolean;
  keywords?: string[];
  presets?: ToolPreset[];
  load: () => Promise<{ default: ComponentType<ToolProps> }>;
}

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<CategoryId, CategoryMeta>;
