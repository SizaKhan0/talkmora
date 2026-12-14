import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { CheckCircle2, Clock3, FileImage, Loader2, ShieldCheck, UploadCloud, XCircle } from 'lucide-react'
import { PageFrame } from '../components/PageFrame'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Select'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { showToast } from '../components/ui/Toast'

type DocumentType = 'nid' | 'driving_license' | 'passport'
type Submission = {
  id: string
  document_type: DocumentType
  status: 'pending' | 'approved' | 'rejected'
  reviewer_note: string | null
  created_at: string
}

const MAX_FILE_BYTES = 5 * 1024 * 1024
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

function validateFile(file: File | null, label: string): string | null {
  if (!file) return `Please select the ${label} image.`
  if (!ACCEPTED_TYPES.includes(file.type)) return 'Use a JPG, PNG or WebP image.'
  if (file.size > MAX_FILE_BYTES) return 'Each image must be 5 MB or smaller.'
  return null
}

export function IdentityVerification() {
  const { user } = useAuth()
  const [documentType, setDocumentType] = useState<DocumentType>('nid')
  const [front, setFront] = useState<File | null>(null)
  const [back, setBack] = useState<File | null>(null)
  const [consent, setConsent] = useState(false)
  const [submission, setSubmission] = useState<Submission | null>(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [featureEnabled, setFeatureEnabled] = useState<boolean | null>(null)

  const loadSubmission = useCallback(async () => {
    if (!supabase || !user) { setLoading(false); return }
    const { data, error: queryError } = await supabase
      .from('identity_verifications')
      .select('id, document_type, status, reviewer_note, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (queryError) setError('Could not load your verification status. Please try again.')
    else setSubmission(data as Submission | null)
    setLoading(false)
  }, [user])

  useEffect(() => {
    let active = true
    async function loadFeature() {
      if (!supabase) { if (active) setFeatureEnabled(false); return }
      const { data } = await supabase.from('app_feature_settings').select('enabled').eq('key','identity_verification').maybeSingle()
      if (active) setFeatureEnabled(Boolean(data?.enabled))
    }
    void loadFeature()
    return () => { active = false }
  }, [])
  useEffect(() => { void loadSubmission() }, [loadSubmission])

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    if (!supabase || !user) { setError('Please sign in again to continue.'); return }
    if (!user.email_confirmed_at) { setError('Verify your email address before submitting identity documents.'); return }
    const frontError = validateFile(front, 'front')
    if (frontError) { setError(frontError); return }
    if (documentType !== 'passport') {
      const backError = validateFile(back, 'back')
      if (backError) { setError(backError); return }
    }
    if (!consent) { setError('Please confirm the identity verification consent.'); return }

    setUploading(true)
    const id = crypto.randomUUID()
    const extension = (file: File) => file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
    const frontPath = `${user.id}/${id}/front.${extension(front!)}`
    const backPath = back && documentType !== 'passport' ? `${user.id}/${id}/back.${extension(back)}` : null

    const { error: rowError } = await supabase.from('identity_verifications').insert({
      id, user_id: user.id, document_type: documentType, front_path: frontPath, back_path: backPath, status: 'pending',
    })
    if (rowError) {
      setUploading(false)
      setError('We could not start your submission. Please try again.')
      return
    }

    const storage = supabase.storage.from('identity-documents')
    const frontUpload = await storage.upload(frontPath, front!, { contentType: front!.type, upsert: false })
    const backUpload = backPath && back ? await storage.upload(backPath, back, { contentType: back.type, upsert: false }) : { error: null }
    if (frontUpload.error || backUpload.error) {
      await storage.remove([frontPath, ...(backPath ? [backPath] : [])])
      await supabase.from('identity_verifications').delete().eq('id', id).eq('user_id', user.id)
      setUploading(false)
      setError('Secure upload failed. Your incomplete submission was removed. Please try again.')
      return
    }

    setUploading(false)
    setFront(null)
    setBack(null)
    setConsent(false)
    showToast('Documents submitted', 'Your identity check is now pending review.')
    await loadSubmission()
  }

  const canSubmit = !submission || submission.status === 'rejected'
  if (featureEnabled === null) return <PageFrame title="Identity verification"><p className="text-sm text-ink-muted">Loading…</p></PageFrame>
  if (!featureEnabled) return <Navigate to="/" replace />

  return (
    <PageFrame title="Identity verification" description="Verify your identity with a secure document upload.">
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="flex items-start gap-3 rounded-2xl border border-line bg-raised p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent-strong" />
          <div>
            <p className="text-sm font-semibold text-ink">Private by design</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">Your files are stored in a private bucket, not public links. Only your account and authorized verification reviewers can access them. Upload JPG, PNG or WebP images up to 5 MB each.</p>
          </div>
        </div>

        {loading ? <div className="flex items-center gap-2 py-6 text-sm text-ink-muted"><Loader2 className="h-4 w-4 animate-spin" /> Loading verification status…</div> : null}

        {!loading && submission ? (
          <div className="rounded-2xl border border-line p-4">
            <div className="flex items-center gap-2">
              {submission.status === 'approved' ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : submission.status === 'rejected' ? <XCircle className="h-5 w-5 text-accent-strong" /> : <Clock3 className="h-5 w-5 text-amber-600" />}
              <p className="text-sm font-semibold text-ink">{submission.status === 'approved' ? 'Identity verified' : submission.status === 'rejected' ? 'Submission needs changes' : 'Pending review'}</p>
            </div>
            <p className="mt-1 text-xs text-ink-muted">Submitted {new Date(submission.created_at).toLocaleString()}</p>
            {submission.reviewer_note ? <p className="mt-3 rounded-xl bg-raised p-3 text-xs text-ink-secondary">{submission.reviewer_note}</p> : null}
            {submission.status === 'pending' ? <p className="mt-3 text-xs text-ink-secondary">You can keep using this page to check the review status. Please do not submit duplicate documents.</p> : null}
          </div>
        ) : null}

        {!loading && canSubmit ? (
          <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line p-4 sm:p-5">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-secondary">Choose document</label>
              <Select value={documentType} onChange={(event) => { setDocumentType(event.target.value as DocumentType); setFront(null); setBack(null) }} options={[
                { value: 'nid', label: 'National ID (NID)' },
                { value: 'driving_license', label: 'Driving licence' },
                { value: 'passport', label: 'Passport' },
              ]} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer flex-col gap-2 rounded-xl border border-dashed border-line p-4 hover:border-accent/60">
                <span className="flex items-center gap-2 text-xs font-semibold text-ink"><UploadCloud className="h-4 w-4" /> Front side</span>
                <span className="text-[11px] text-ink-muted">Clear, readable image</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" required onChange={(event) => setFront(event.target.files?.[0] ?? null)} className="w-full text-xs text-ink-secondary file:mr-2 file:rounded-full file:border-0 file:bg-raised file:px-3 file:py-1.5 file:text-xs" />
                {front ? <span className="flex items-center gap-1 text-[11px] text-ink-secondary"><FileImage className="h-3.5 w-3.5" />{front.name}</span> : null}
              </label>
              {documentType !== 'passport' ? (
                <label className="flex cursor-pointer flex-col gap-2 rounded-xl border border-dashed border-line p-4 hover:border-accent/60">
                  <span className="flex items-center gap-2 text-xs font-semibold text-ink"><UploadCloud className="h-4 w-4" /> Back side</span>
                  <span className="text-[11px] text-ink-muted">Upload the reverse side</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" required onChange={(event) => setBack(event.target.files?.[0] ?? null)} className="w-full text-xs text-ink-secondary file:mr-2 file:rounded-full file:border-0 file:bg-raised file:px-3 file:py-1.5 file:text-xs" />
                  {back ? <span className="flex items-center gap-1 text-[11px] text-ink-secondary"><FileImage className="h-3.5 w-3.5" />{back.name}</span> : null}
                </label>
              ) : null}
            </div>
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-secondary">
              <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5" />
              <span>I consent to TalkMora securely processing these document images for identity verification. I understand they will be accessible only to authorized reviewers and retained only as long as required by the verification and applicable retention policy.</span>
            </label>
            {error ? <p role="alert" className="rounded-xl border border-accent-strong/30 bg-accent/10 px-3 py-2 text-xs text-accent-strong">{error}</p> : null}
            <Button type="submit" fullWidth disabled={uploading || !consent}>
              {uploading ? <><Loader2 className="h-4 w-4 animate-spin" /> Uploading securely…</> : 'Submit for verification'}
            </Button>
            <p className="text-[11px] leading-relaxed text-ink-muted">Do not upload someone else’s document. Avoid screenshots or edited images. Never share your document number in chat.</p>
          </form>
        ) : null}
      </div>
    </PageFrame>
  )
}
