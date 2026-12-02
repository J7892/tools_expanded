import type { CategoryId, FileKind, ToolDefinition, ToolPreset } from './types';

// Auto-discover every tool metadata module under src/tools/<category>/<id>/meta.ts
const modules = import.meta.glob<{ default: ToolDefinition }>('../tools/**/meta.ts', {
  eager: true,
});

export const ALL_TOOLS: ToolDefinition[] = Object.values(modules)
  .map((m) => m.default)
  .filter(Boolean)
  .sort((a, b) => a.name.localeCompare(b.name));

export const TOOL_MAP: Map<string, ToolDefinition> = new Map(ALL_TOOLS.map((t) => [t.id, t]));

export function getTool(id: string): ToolDefinition | undefined {
  return TOOL_MAP.get(id);
}

export function getToolsInCategory(category: CategoryId, disabledIds?: Set<string>): ToolDefinition[] {
  return ALL_TOOLS.filter(
    (t) => t.category === category && (!disabledIds || !disabledIds.has(t.id))
  );
}

export function getToolsForFileKind(
  kind: FileKind,
  multiple: boolean,
  disabledIds?: Set<string>
): ToolDefinition[] {
  return ALL_TOOLS.filter((t) => {
    if (disabledIds?.has(t.id)) return false;
    if (!t.accepts || t.accepts.length === 0) return false;
    const matchesKind = t.accepts.includes(kind) || t.accepts.includes('any');
    if (!matchesKind) return false;
    if (multiple && !t.multiple && kind !== 'any') return false;
    return true;
  }).sort((a, b) => {
    const aExact = a.accepts?.includes(kind) ? 1 : 0;
    const bExact = b.accepts?.includes(kind) ? 1 : 0;
    return bExact - aExact || a.name.localeCompare(b.name);
  });
}

export interface SearchableEntry {
  kind: 'tool' | 'preset';
  tool: ToolDefinition;
  preset?: ToolPreset;
  title: string;
  subtitle: string;
  searchText: string;
}

export function buildSearchIndex(disabledIds?: Set<string>): SearchableEntry[] {
  const entries: SearchableEntry[] = [];
  for (const tool of ALL_TOOLS) {
    if (disabledIds?.has(tool.id)) continue;
    entries.push({
      kind: 'tool',
      tool,
      title: tool.name,
      subtitle: tool.description,
      searchText: [tool.id, tool.name, tool.description, tool.category, ...(tool.keywords ?? [])]
        .join(' ')
        .toLowerCase(),
    });
    for (const preset of tool.presets ?? []) {
      entries.push({
        kind: 'preset',
        tool,
        preset,
        title: preset.name,
        subtitle: preset.description ?? `${tool.name} preset`,
        searchText: [
          preset.id,
          preset.name,
          preset.description ?? '',
          tool.name,
          tool.category,
          ...(preset.keywords ?? []),
        ]
          .join(' ')
          .toLowerCase(),
      });
    }
  }
  return entries;
}
