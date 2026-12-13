import { useState } from 'react'
import {
  Download,
  FileText,
  Film,
  FolderOpen,
  Grid3X3,
  Image as ImageIcon,
  List,
  Music,
  Search,
  Upload,
} from 'lucide-react'
import { files, mediaItems, type DemoMediaItem } from '../lib/demo-data'
import { useDemoNotice } from '../hooks/useDemoNotice'
import { cn } from '../lib/utils'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { IconButton } from '../components/ui/IconButton'
import { NoticeBanner } from '../components/ui/NoticeBanner'
import { SearchInput } from '../components/ui/SearchInput'
import { Tabs } from '../components/ui/Tabs'

type MediaTab = 'media' | 'files'
type MediaView = 'grid' | 'list'

const KIND_ICONS = {
  image: ImageIcon,
  video: Film,
  audio: Music,
  doc: FileText,
} as const

export function MediaFiles() {
  const [tab, setTab] = useState<MediaTab>('media')
  const [view, setView] = useState<MediaView>('grid')
  const [search, setSearch] = useState('')
  const { notice, show, dismiss } = useDemoNotice()

  const source: DemoMediaItem[] = tab === 'media' ? mediaItems : files
  const filtered = source.filter((item) => item.name.toLowerCase().includes(search.trim().toLowerCase()))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Media & Files</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">
            Everything shared across your conversations — images, voice notes, recordings and documents.
          </p>
        </div>
        <Button
          icon={<Upload className="h-4 w-4" />}
          onClick={() =>
            show(
              'Uploads arrive with Cloudflare R2',
              'File storage is planned on Cloudflare R2 (Settings → Integrations). This preview shows sample media from demo conversations — no files are uploaded.',
            )
          }
        >
          Upload
        </Button>
      </div>

      {notice ? (
        <NoticeBanner tone="info" title={notice.title} onDismiss={dismiss}>
          {notice.body}
        </NoticeBanner>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Tabs
          className="border-0"
          value={tab}
          onChange={(id) => setTab(id as MediaTab)}
          tabs={[
            { id: 'media', label: 'Media', icon: <Grid3X3 className="h-4 w-4" />, count: mediaItems.length },
            { id: 'files', label: 'Files', icon: <FolderOpen className="h-4 w-4" />, count: files.length },
          ]}
        />
        <div className="ml-auto flex items-center gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Search files…" aria-label="Search media" className="w-56" />
          <div className="flex items-center rounded-xl border border-line p-0.5">
            <IconButton
              label="Grid view"
              icon={<Grid3X3 className="h-4 w-4" />}
              size="sm"
              active={view === 'grid'}
              onClick={() => setView('grid')}
            />
            <IconButton
              label="List view"
              icon={<List className="h-4 w-4" />}
              size="sm"
              active={view === 'list'}
              onClick={() => setView('list')}
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-sm text-ink-muted">No items match “{search}”.</p>
        </Card>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => {
            const Icon = KIND_ICONS[item.kind]
            return (
              <Card key={item.id} className="group overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card">
                <div className={cn('relative flex aspect-[4/3] items-center justify-center bg-gradient-to-br', item.tint)}>
                  <div className="absolute inset-0 tm-noise opacity-25" aria-hidden />
                  <Icon className="h-10 w-10 text-white/85 transition-transform duration-300 group-hover:scale-110" />
                  <Badge tone="neutral" className="absolute left-2.5 top-2.5 bg-black/25 text-[8px] text-white ring-0">
                    {item.kind}
                  </Badge>
                  <button
                    type="button"
                    aria-label={`Download ${item.name}`}
                    onClick={() =>
                      show(
                        'Downloads are a preview',
                        'Files live in demo data only. Real downloads arrive with Cloudflare R2 storage.',
                      )
                    }
                    className="tm-focus absolute bottom-2.5 right-2.5 rounded-lg bg-white/20 p-1.5 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
                <div className="p-3">
                  <p className="truncate text-xs font-semibold text-ink">{item.name}</p>
                  <p className="mt-0.5 truncate text-[10px] text-ink-muted">
                    {item.size} · {item.sharedBy} · {item.date}
                  </p>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-line/70">
            {filtered.map((item) => {
              const Icon = KIND_ICONS[item.kind]
              return (
                <li key={item.id} className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-ink/[0.03]">
                  <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br', item.tint)}>
                    <Icon className="h-4.5 w-4.5 text-white/90" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{item.name}</p>
                    <p className="truncate text-[11px] text-ink-muted">
                      {item.size} · shared by {item.sharedBy} · {item.date}
                    </p>
                  </div>
                  <Badge tone="neutral" className="text-[9px]">{item.kind}</Badge>
                  <IconButton
                    label={`Download ${item.name}`}
                    icon={<Download className="h-4 w-4" />}
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      show(
                        'Downloads are a preview',
                        'Files live in demo data only. Real downloads arrive with Cloudflare R2 storage.',
                      )
                    }
                  />
                </li>
              )
            })}
          </ul>
        </Card>
      )}

      <Card className="flex items-center gap-4 border-dashed p-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Search className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-ink">Smart search across shared files</p>
          <p className="mt-0.5 text-xs text-ink-muted">
            Full-text and semantic search over everything shared in your chats — planned for a future
            batch, powered by the TalkMora database.
          </p>
        </div>
      </Card>
    </div>
  )
}
