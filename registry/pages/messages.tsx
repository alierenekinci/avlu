'use client'
import { Button, cn, Composer, CopyButton, PageHeader, RecordList, ShowMore, TaskProgress, useFormat, useStored, type FileItem, type TaskStep } from 'avlu-kit'
import { ChevronLeft, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { AppFrame } from './app-frame'
import { orders } from './orders-data'

/** Örnek yazışma ekranı: Defter'e soru sorulur, yanıt siparişlerden hazırlanır. Yanıtlar kurgusaldır. */

interface Message { from: 'me' | 'app'; text: string; files?: string[] }
interface Thread { id: string; title: string; messages: Message[]; date: number }

const day = 864e5
const late = orders.filter((o) => o.status === 'gecikti')
const answer = `Geciken ${late.length} sipariş var. En eskisi ${late.at(-1)!.id}, ${late.at(-1)!.customer}.\n\nBugün üç işi bitirirsen gecikenlerin yarısı kapanır: ${late.slice(0, 3).map((o) => o.id).join(', ')}. İkisi aynı malzemeden, birlikte kesilebilir.`

const initial = (now: number): Thread[] => [
  { id: 'bos', title: 'Yeni soru', messages: [], date: now },
  { id: 'ciro', title: 'Kasım cirosu neden düştü?', date: now - day, messages: [{ from: 'me', text: 'Kasım cirosu neden düştü?' }, { from: 'app', text: 'Kasımda teslim edilen iş sayısı aynı, ama ceviz raf siparişi azaldı. Ortalama sipariş tutarı ₺6.100 yerine ₺5.200 oldu.' }] },
  { id: 'kargo', title: 'Haftaya kargoya çıkacaklar', date: now - 6 * day, messages: [{ from: 'me', text: 'Haftaya kargoya çıkacakları listele' }, { from: 'app', text: '9 sipariş çıkacak: 4 İstanbul, 3 Bursa, 2 Muğla. Muğla için araç bir gün önce ayrılmalı.' }] },
]

const stages = ['Siparişlere bakılıyor', 'Teslim tarihleri karşılaştırılıyor', 'Yanıt yazılıyor']

export function MessagesPage() {
  const format = useFormat()
  const end = useRef<HTMLDivElement>(null)
  const [threads, setThreads] = useState(() => initial(Date.now()))
  const [open, setOpen] = useState<string | null>(null)
  const [draft, setDraft] = useStored('defter:mesaj', '')
  const [files, setFiles] = useState<FileItem[]>([])
  const [work, setWork] = useState<{ stage: number; since: number } | null>(null)
  const id = open ?? 'bos'
  const thread = threads.find((t) => t.id === id)!
  const push = (message: Message, title?: string) => setThreads((all) => all.map((t) => (t.id === id ? { ...t, title: t.messages.length ? t.title : (title ?? t.title), date: Date.now(), messages: [...t.messages, message] } : t)))

  useEffect(() => {
    if (!work) return
    const timer = setTimeout(() => {
      if (work.stage < stages.length - 1) setWork({ ...work, stage: work.stage + 1 })
      else { setWork(null); push({ from: 'app', text: answer }) }
    }, 1600)
    return () => clearTimeout(timer)
  })
  useEffect(() => { if (thread.messages.length > 0) end.current?.scrollIntoView({ block: 'nearest' }) }, [thread.messages.length, work])

  const send = () => {
    const text = draft.trim() || files.map((f) => f.name).join(', ')
    push({ from: 'me', text, files: draft.trim() ? files.map((f) => f.name) : undefined }, text)
    setDraft('')
    setFiles([])
    setWork({ stage: 0, since: Date.now() })
  }
  const steps: TaskStep[] = stages.map((label, i) => ({ label, state: !work || i > work.stage ? 'waiting' : i < work.stage ? 'done' : 'running' }))

  return (
    <AppFrame page="mesajlar">
      <div className="grid gap-x-10 gap-y-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <div className={cn('min-w-0 space-y-4', open !== null && 'max-lg:hidden')}>
          <PageHeader title="Mesajlar" description="Siparişlerin hakkında soru sor." />
          <RecordList label="Konuşmalar" items={threads.map((t) => ({ id: t.id, title: t.title, description: t.messages.length ? format.period(t.date) : 'Boş', current: t.id === id, onSelect: () => { setOpen(t.id); setWork(null) } }))} />
        </div>
        <section aria-label={thread.title} className={cn('flex min-h-[calc(100dvh-9rem)] min-w-0 flex-col', open === null && 'max-lg:hidden')}>
          <Button variant="plain" size="sm" className="mb-2 -ml-3 w-fit lg:hidden" onClick={() => setOpen(null)}><ChevronLeft aria-hidden />Mesajlar</Button>
          <div className="flex-1 space-y-6 pb-8">
            {thread.messages.length === 0 && !work && (
              <div className="grid min-h-[40svh] content-center justify-items-start gap-4">
                <Sparkles className="size-7 text-ink-2" aria-hidden />
                <h2 className="text-title-3 font-semibold">Bugün neye bakalım?</h2>
                <div className="flex flex-wrap gap-2">{['Geciken siparişleri özetle', 'Bu hafta ne teslim edilecek?', 'Hangi malzeme bitiyor?'].map((q) => <Button key={q} variant="outline" size="sm" onClick={() => setDraft(q)}>{q}</Button>)}</div>
              </div>
            )}
            {thread.messages.map((m, i) => m.from === 'me' ? (
              <div key={i} className="ml-auto w-fit max-w-[85%] rounded-panel bg-accent-soft px-4 py-2.5 text-body">
                {m.files && m.files.length > 0 && <p className="mb-1 text-caption text-ink-2">{m.files.join(', ')}</p>}
                <ShowMore lines={8}><p className="whitespace-pre-wrap">{m.text}</p></ShowMore>
              </div>
            ) : (
              <div key={i} className="max-w-read">
                <p className="text-body whitespace-pre-wrap">{m.text}</p>
                <CopyButton className="mt-1 -ml-2 text-ink-2" value={m.text} label="Yanıtı kopyala" />
              </div>
            ))}
            {work && <TaskProgress className="max-w-read" title="Yanıt hazırlanıyor" status={stages[work.stage]!} startedAt={work.since} steps={steps} />}
            <div ref={end} />
          </div>
          <div className="sticky bottom-0 bg-ground pb-[max(0.75rem,var(--avlu-safe-bottom))]">
            <Composer
              label="Sorun"
              placeholder="Siparişlerinle ilgili bir şey sor"
              value={draft}
              onValueChange={setDraft}
              onSend={send}
              busy={work !== null}
              onStop={() => { setWork(null); push({ from: 'app', text: 'Yanıt durduruldu.' }) }}
              files={files}
              onFiles={(list) => setFiles([...files, ...list.map((f) => ({ id: `${f.name}-${files.length}`, name: f.name, size: f.size, status: 'done' as const }))])}
              onRemoveFile={(f) => setFiles(files.filter((x) => x.id !== f))}
              accept="image/*,.pdf,.xlsx"
              maxSize={20 * 1024 * 1024}
            />
          </div>
        </section>
      </div>
    </AppFrame>
  )
}

export default MessagesPage
