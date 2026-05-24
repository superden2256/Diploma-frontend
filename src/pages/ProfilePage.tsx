import { useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BookOpen, Mail, Pen, User as UserIcon } from 'lucide-react'
import { getUserProfile, updateUserProfile } from '../api/userService'
import type { UpdateUserProfileRequest } from '../api/types'

function FieldRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-slate-500">{icon}</div>
      <div className="min-w-0">
        <div className="text-xs font-medium text-slate-500">{label}</div>
        <div className="truncate text-sm text-slate-900">{value}</div>
      </div>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-4 w-40 rounded bg-slate-200" />
      <div className="space-y-2">
        <div className="h-3 w-24 rounded bg-slate-200" />
        <div className="h-4 w-full rounded bg-slate-200" />
      </div>
      <div className="space-y-2">
        <div className="h-3 w-28 rounded bg-slate-200" />
        <div className="h-4 w-3/4 rounded bg-slate-200" />
      </div>
      <div className="space-y-2">
        <div className="h-3 w-28 rounded bg-slate-200" />
        <div className="h-24 w-full rounded bg-slate-200" />
      </div>
      <div className="h-9 w-28 rounded bg-slate-200" />
    </div>
  )
}

export default function ProfilePage() {
  const queryClient = useQueryClient()

  const profileQuery = useQuery({
    queryKey: ['userProfile'],
    queryFn: getUserProfile,
  })

  const profile = profileQuery.data

  const [specialty, setSpecialty] = useState('')
  const [bio, setBio] = useState('')
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null)
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null)
  const formInitialized = useRef(false)

  useEffect(() => {
    if (!profile) return
    if (formInitialized.current) return
    formInitialized.current = true
    setSpecialty(profile.specialty ?? '')
    setBio(profile.bio ?? '')
  }, [profile])

  const updateMutation = useMutation({
    mutationFn: (data: UpdateUserProfileRequest) => updateUserProfile(data),
    onSuccess: (updated) => {
      queryClient.setQueryData(['userProfile'], updated)
      setSaveSuccessMessage('Profile updated successfully.')
      setSaveErrorMessage(null)
    },
    onError: (err: unknown) => {
      setSaveSuccessMessage(null)
      setSaveErrorMessage(err instanceof Error ? err.message : 'Could not update profile.')
    },
  })

  const isSaving = updateMutation.isPending

  const readOnlyItems = useMemo(() => {
    return {
      email: profile?.email ?? '—',
      firstName: profile?.firstName ?? '—',
      lastName: profile?.lastName ?? '—',
      username: profile?.username ?? '—',
      groupName: profile?.groupName ?? '—',
      department: profile?.department ?? '—',
    }
  }, [profile])

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">User Profile</h1>
            <p className="mt-1 text-sm text-slate-600">Manage your public profile details.</p>
          </div>
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
            Verified via Keycloak
          </span>
        </div>

        <div className="mt-6">
          {profileQuery.isLoading && <LoadingSkeleton />}

          {profileQuery.isError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
              <div className="text-sm font-medium text-rose-800">Failed to load profile</div>
              <div className="mt-1 text-sm text-rose-700">
                {profileQuery.error instanceof Error
                  ? profileQuery.error.message
                  : 'The backend may be down or unreachable.'}
              </div>
              <button
                type="button"
                className="mt-3 inline-flex items-center justify-center rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                onClick={() => profileQuery.refetch()}
              >
                Retry
              </button>
            </div>
          )}

          {profileQuery.isSuccess && profile && (
            <div className="space-y-6">
              <section>
                <div className="text-sm font-semibold text-slate-900">Account</div>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <FieldRow icon={<Mail className="h-4 w-4" />} label="Email" value={readOnlyItems.email} />
                  <FieldRow
                    icon={<UserIcon className="h-4 w-4" />}
                    label="First Name"
                    value={readOnlyItems.firstName}
                  />
                  <FieldRow
                    icon={<UserIcon className="h-4 w-4" />}
                    label="Last Name"
                    value={readOnlyItems.lastName}
                  />
                  <FieldRow
                    icon={<UserIcon className="h-4 w-4" />}
                    label="Username"
                    value={readOnlyItems.username}
                  />
                  <FieldRow
                    icon={<UserIcon className="h-4 w-4" />}
                    label="Group"
                    value={readOnlyItems.groupName}
                  />
                  <FieldRow
                    icon={<UserIcon className="h-4 w-4" />}
                    label="Department"
                    value={readOnlyItems.department}
                  />
                </div>
              </section>

              <div className="h-px w-full bg-slate-200" />

              <section>
                <div className="text-sm font-semibold text-slate-900">Profile</div>
                <form
                  className="mt-4 space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault()
                    setSaveSuccessMessage(null)
                    setSaveErrorMessage(null)
                    updateMutation.mutate({
                      specialty: specialty.trim() || null,
                      bio: bio.trim() || null,
                    })
                  }}
                >
                  <label className="block">
                    <div className="mb-1 flex items-center gap-2 text-xs font-medium text-slate-600">
                      <BookOpen className="h-4 w-4 text-slate-500" />
                      Specialty
                    </div>
                    <input
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      placeholder='e.g., "Software Engineer"'
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-slate-900/10 focus:ring-2"
                    />
                  </label>

                  <label className="block">
                    <div className="mb-1 flex items-center gap-2 text-xs font-medium text-slate-600">
                      <Pen className="h-4 w-4 text-slate-500" />
                      Bio
                    </div>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      rows={5}
                      placeholder="Tell us a bit about yourself…"
                      className="w-full resize-y rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-slate-900/10 focus:ring-2"
                    />
                  </label>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                    >
                      {isSaving ? 'Saving…' : 'Save changes'}
                    </button>
                    {saveErrorMessage && <div className="text-sm text-rose-700">{saveErrorMessage}</div>}
                  </div>
                </form>
                {saveSuccessMessage && (
                  <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                    {saveSuccessMessage}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
