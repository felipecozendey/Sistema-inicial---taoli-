import { create } from './create-store'
import { supabase } from '@/lib/supabase/client'
import { toast } from 'sonner'

export interface ProfessionalProfile {
  id: string
  user_id: string
  profession: string
  register_code: string | null
  specialty: string | null
  phone: string | null
  bio: string | null
  clinic_name: string | null
  created_at: string
  updated_at: string
}

export type ConsentScope = 'tarefas' | 'saude' | 'financas' | 'estudos'

export interface CareLocation {
  id: string
  name: string
  type: string
  color?: string
}

export interface PatientLink {
  id: string
  professional_id: string
  patient_id: string
  status: 'pending' | 'active' | 'rejected' | 'ended'
  requested_by: string
  created_at: string
  responded_at: string | null
  granted_pages: string[]
  allow_multidisciplinary?: boolean
  is_offline?: boolean
  offline_details?: {
    phone?: string
    birth_date?: string
    gender?: string
    notes?: string
    care_locations?: string[]
    created_offline_at?: string
    created_by_professional_id?: string
    first_conversion_by?: string
    conversion_requested_at?: string
    [key: string]: any
  }
  patient_name?: string
  patient_email?: string
  professional_name?: string
  professional_email?: string
  professional_profession?: string
  professional_register?: string
  professional_specialty?: string | null
  professional_clinic?: string | null
}

export interface Appointment {
  id: string
  professional_id: string
  patient_id: string
  title: string | null
  scheduled_at: string
  duration_minutes: number
  status: 'scheduled' | 'done' | 'canceled' | 'no_show'
  notes: string | null
  location_name?: string | null
  reminder_task_id?: string | null
  created_at: string
  updated_at: string
  patient_name?: string
}

export interface ClinicalNote {
  id: string
  professional_id: string
  patient_id: string
  appointment_id: string | null
  title?: string | null
  content: string
  is_multidisciplinary?: boolean
  created_at: string
  updated_at: string
  patient_name?: string
  professional_name?: string
}

export interface PatientReadData {
  patient_id: string
  goals: any | null
  latest_metrics: any | null
  metrics_history: any[]
  medical_exams: any[]
  habits_count: number
  habits_adherence_pct: number
  tasks_count: number
  tasks_completed_count: number
}

export interface PatientTarefasData {
  tasks: any[]
  habits: any[]
  checklist: any[]
  pending_tasks: number
  completed_tasks: number
  recent_tasks: any[]
  habits_summary: {
    id: string
    title: string
    frequency: string
    streak: number
    completion_rate_pct: number
    weekly_progress_pct: number
  }[]
}

export interface PatientSaudeData {
  goals: any | null
  latest_metrics: any | null
  metrics_history: any[]
  medical_exams: any[]
  meal_logs: any[]
  metabolic_logs: any[]
  diet_plans: any[]
  recipes: any[]
  workout_routines: any[]
}

export interface PatientFinancasData {
  bank_accounts: any[]
  recent_transactions: any[]
  monthly_income: number
  monthly_expense: number
  balance: number
  total_invested: number
  total_current_invested: number
  investments: any[]
  pending_billings: any[]
  pending_billings_total: number
}

export interface PatientEstudosData {
  notebooks: any[]
  notes: any[]
  decks: any[]
  flashcards_count: number
  review_logs_count: number
  recent_reviews: any[]
}

export interface PatientMenteEvaluation {
  id: string
  date: string
  mood: number
  stress_level: number
  anxiety_level: number
  sadness_level: number
  sleep_quality: number
  mental_triggers: string
  created_at: string
}

export interface PatientMenteData {
  evaluations: PatientMenteEvaluation[]
  journals: { id: string; content: string; created_at: string; date: string }[]
  events: { id: string; description: string; created_at: string; date: string }[]
  latest_evaluation: PatientMenteEvaluation | null
  averages_7d: {
    mood: number
    stress: number
    anxiety: number
    sadness: number
    sleep: number
  } | null
  averages_30d: {
    mood: number
    stress: number
    anxiety: number
    sadness: number
    sleep: number
  } | null
}

export interface ActivePatientContext {
  id: string
  displayName: string
  grantedPages: string[]
}

interface ProfessionalState {
  profile: ProfessionalProfile | null
  professionalLocations: CareLocation[]
  patients: PatientLink[]
  incomingInvites: PatientLink[]
  myProfessionals: PatientLink[]
  appointments: Appointment[]
  notes: ClinicalNote[]
  loading: boolean
  error: string | null
  activePatient: ActivePatientContext | null
  professionalNamesCache: Map<string, string>

  // Methods
  setActivePatient: (patient: ActivePatientContext | null) => void
  getProfessionalNames: (ids: string[]) => Promise<Map<string, string>>
  loadProfessionalData: () => Promise<void>
  loadPatientConsentData: () => Promise<void>
  upsertClinicProfile: (data: Partial<ProfessionalProfile>) => Promise<boolean>
  saveProfessionalLocations: (locations: CareLocation[]) => Promise<boolean>

  // Patient link management
  invitePatientByEmail: (email: string) => Promise<boolean>
  checkOfflineEmail: (email: string) => Promise<{
    status: 'free' | 'offline_patient' | 'registered_user' | 'already_linked'
    patient_id?: string
    first_professional_id?: string
    first_professional_name?: string
    message?: string
  }>
  createOfflinePatient: (data: {
    displayName: string
    email?: string
    phone?: string
    birthDate?: string
    gender?: string
    notes?: string
    careLocations?: string[]
  }) => Promise<{ ok: boolean; patientId?: string; error?: string }>
  setOfflinePatientEmail: (
    patientId: string,
    email: string,
  ) => Promise<{ ok: boolean; error?: string }>
  convertOfflinePatient: (patientId: string) => Promise<{
    ok: boolean
    isFirst?: boolean
    warning?: string
    message?: string
    actionLink?: string | null
  }>
  respondPatientInvite: (
    linkId: string,
    accept: boolean,
    grantedPages?: string[],
    allowMultidisciplinary?: boolean,
  ) => Promise<boolean>
  updateGrantedPages: (
    linkId: string,
    grantedPages: string[],
    allowMultidisciplinary?: boolean,
  ) => Promise<boolean>
  updatePatientCareLocations: (linkId: string, careLocations: string[]) => Promise<boolean>
  deletePatientFromPro: (linkId: string) => Promise<boolean>
  endPatientLink: (linkId: string) => Promise<boolean>
  restorePatientLink: (linkId: string) => Promise<boolean>

  // Appointments
  createAppointment: (data: {
    patient_id: string
    title?: string
    scheduled_at: string
    duration_minutes?: number
    notes?: string
    location_name?: string | null
    createReminder?: boolean
  }) => Promise<boolean>
  updateAppointment: (
    id: string,
    data: {
      patient_id?: string
      title?: string
      scheduled_at?: string
      duration_minutes?: number
      notes?: string
      location_name?: string | null
      createReminder?: boolean
    },
  ) => Promise<boolean>
  updateAppointmentStatus: (
    id: string,
    status: 'scheduled' | 'done' | 'canceled' | 'no_show',
  ) => Promise<boolean>
  deleteAppointment: (id: string) => Promise<boolean>

  // Notes
  fetchPatientClinicalNotes: (patientId: string) => Promise<ClinicalNote[]>
  createClinicalNote: (data: {
    patient_id: string
    appointment_id?: string | null
    title?: string | null
    content: string
    is_multidisciplinary?: boolean
  }) => Promise<boolean>
  updateClinicalNote: (
    id: string,
    content: string,
    extra?: { title?: string | null; is_multidisciplinary?: boolean },
  ) => Promise<boolean>
  deleteClinicalNote: (id: string) => Promise<boolean>

  // Patient details reader
  fetchPatientSharedData: (patientId: string) => Promise<PatientReadData | null>
  fetchPatientTarefas: (patientId: string) => Promise<PatientTarefasData | null>
  fetchPatientSaude: (patientId: string) => Promise<PatientSaudeData | null>
  fetchPatientMente: (patientId: string) => Promise<PatientMenteData | null>
  fetchPatientFinancas: (patientId: string) => Promise<PatientFinancasData | null>
  fetchPatientEstudos: (patientId: string) => Promise<PatientEstudosData | null>
  fetchPatientMultidisciplinaryScopes: (patientId: string) => Promise<{
    allowMultidisciplinary: boolean
    activeScopes: {
      scope: string
      professionalId: string
      professionalName: string
      isDirectGrant: boolean
    }[]
  }>
}

export const useProfessionalStore = create<ProfessionalState>((set, get) => ({
  profile: null,
  professionalLocations: [],
  patients: [],
  incomingInvites: [],
  myProfessionals: [],
  appointments: [],
  notes: [],
  loading: false,
  error: null,
  activePatient: null,
  professionalNamesCache: new Map<string, string>(),

  setActivePatient: (patient: ActivePatientContext | null) => {
    set({ activePatient: patient })
  },

  getProfessionalNames: async (ids: string[]) => {
    const uniqueIds = Array.from(new Set(ids.filter(Boolean)))
    if (uniqueIds.length === 0) return new Map<string, string>()

    const cache = new Map(get().professionalNamesCache)
    const missing = uniqueIds.filter((id) => !cache.has(id))

    if (missing.length > 0) {
      try {
        const [profilesRes, clinicRes] = await Promise.all([
          supabase.from('profiles').select('id, name, email').in('id', missing),
          (supabase as any)
            .from('professional_profiles')
            .select('user_id, profession')
            .in('user_id', missing),
        ])

        const clinicMap = new Map<string, string>()
        if (clinicRes.data) {
          clinicRes.data.forEach((c: any) => {
            clinicMap.set(c.user_id, c.profession || '')
          })
        }

        if (profilesRes.data) {
          profilesRes.data.forEach((p: any) => {
            const rawName = (p.name || p.email?.split('@')[0] || '').trim()
            if (!rawName) {
              cache.set(p.id, 'Profissional')
              return
            }
            const parts = rawName.split(/\s+/)
            const formatted = parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1]}` : parts[0]
            const profession = clinicMap.get(p.id) || ''
            const prefix = profession.toLowerCase().includes('nutri')
              ? 'Nutri'
              : profession.toLowerCase().includes('médic') ||
                  profession.toLowerCase().includes('medic')
                ? 'Dr.'
                : 'Dr(a).'
            cache.set(p.id, `${prefix} ${formatted}`)
          })
        }

        // Fill any remaining with fallback
        missing.forEach((id) => {
          if (!cache.has(id)) cache.set(id, 'Profissional')
        })

        set({ professionalNamesCache: cache })
      } catch (e) {
        console.error('Error fetching professional names:', e)
      }
    }

    return cache
  },

  loadProfessionalData: async () => {
    set({ loading: true, error: null })
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        set({ loading: false })
        return
      }

      // Fetch professional profile, patient links, appointments, notes, user's profile (for professional_locations)
      const [profRes, linksRes, apptsRes, notesRes, userProfileRes] = await Promise.all([
        (supabase as any)
          .from('professional_profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle(),
        // Schema regenerado diverge (patient_link_id/appointment_date): acesso loose
        // via (supabase as any), convenção do projeto.
        (supabase as any)
          .from('professional_patients')
          .select('*')
          .eq('professional_id', user.id)
          .order('created_at', { ascending: false }),
        (supabase as any)
          .from('professional_appointments')
          .select('*')
          .eq('professional_id', user.id)
          .order('scheduled_at', { ascending: true }),
        (supabase as any)
          .from('professional_notes')
          .select('*')
          .eq('professional_id', user.id)
          .order('created_at', { ascending: false }),
        (supabase as any)
          .from('profiles')
          .select('id, professional_locations')
          .eq('id', user.id)
          .maybeSingle(),
      ])

      const loadedLocations: CareLocation[] = Array.isArray(
        (userProfileRes.data as any)?.professional_locations,
      )
        ? ((userProfileRes.data as any).professional_locations as any[])
        : []

      const rawLinks = linksRes.data || []
      const rawAppts = apptsRes.data || []
      const rawNotes = notesRes.data || []

      // Collect patient ids to fetch display names / emails
      const patientIds = Array.from(
        new Set([
          ...rawLinks.map((l: any) => l.patient_id),
          ...rawAppts.map((a: any) => a.patient_id),
          ...rawNotes.map((n: any) => n.patient_id),
        ]),
      )

      let patientProfilesMap: Record<string, { name: string; email: string }> = {}
      if (patientIds.length > 0) {
        const { data: pProfiles } = await supabase
          .from('profiles')
          .select('id, name, email')
          .in('id', patientIds)

        if (pProfiles) {
          pProfiles.forEach((p: any) => {
            patientProfilesMap[p.id] = {
              name: p.name || p.email?.split('@')[0] || 'Paciente',
              email: p.email || '',
            }
          })
        }
      }

      const enrichedLinks: PatientLink[] = rawLinks.map((l: any) => ({
        ...l,
        granted_pages: Array.isArray(l.granted_pages) ? l.granted_pages : [],
        allow_multidisciplinary: Boolean(l.allow_multidisciplinary),
        is_offline: Boolean((l as any).is_offline),
        offline_details: l.offline_details || {},
        patient_name: patientProfilesMap[l.patient_id]?.name || 'Paciente',
        patient_email: patientProfilesMap[l.patient_id]?.email || '',
      }))

      const enrichedAppts: Appointment[] = rawAppts.map((a: any) => ({
        ...a,
        patient_name: patientProfilesMap[a.patient_id]?.name || 'Paciente',
      }))

      const enrichedNotes: ClinicalNote[] = rawNotes.map((n: any) => ({
        ...n,
        patient_name: patientProfilesMap[n.patient_id]?.name || 'Paciente',
      }))

      set({
        profile: profRes.data as ProfessionalProfile | null,
        professionalLocations: loadedLocations,
        patients: enrichedLinks,
        appointments: enrichedAppts,
        notes: enrichedNotes,
        loading: false,
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao carregar dados do consultório'
      set({ error: message, loading: false })
      toast.error(message)
    }
  },

  loadPatientConsentData: async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      // Find links where current user is the patient
      const { data: links } = await (supabase as any)
        .from('professional_patients')
        .select('*')
        .eq('patient_id', user.id)
        .order('created_at', { ascending: false })

      if (!links || links.length === 0) {
        set({ incomingInvites: [], myProfessionals: [] })
        return
      }

      // Collect professional user ids
      const profUserIds = Array.from(
        new Set<string>(links.map((l: any) => l.professional_id as string)),
      )
      const [profProfilesRes, clinicProfilesRes] = await Promise.all([
        supabase.from('profiles').select('id, name, email').in('id', profUserIds),
        (supabase as any).from('professional_profiles').select('*').in('user_id', profUserIds),
      ])

      const profMap: Record<string, { name: string; email: string }> = {}
      const clinicMap: Record<string, any> = {}

      if (profProfilesRes.data) {
        profProfilesRes.data.forEach((p: any) => {
          const emailPrefix = p.email ? p.email.split('@')[0] : ''
          profMap[p.id] = {
            name: p.name?.trim() ? p.name : emailPrefix || p.email || 'Profissional',
            email: p.email || '',
          }
        })
      }
      if (clinicProfilesRes.data) {
        clinicProfilesRes.data.forEach((c: any) => {
          clinicMap[c.user_id] = c
        })
      }

      const incoming: PatientLink[] = []
      const activeOrEnded: PatientLink[] = []

      links.forEach((l: any) => {
        const profInfo = profMap[l.professional_id]
        const clinicInfo = clinicMap[l.professional_id]
        const item: PatientLink = {
          ...l,
          granted_pages: Array.isArray(l.granted_pages) ? l.granted_pages : [],
          allow_multidisciplinary: Boolean(l.allow_multidisciplinary),
          professional_name: profInfo?.name || profInfo?.email || 'Profissional',
          professional_email: profInfo?.email || '',
          professional_profession: clinicInfo?.profession || 'Profissional da Saúde',
          professional_register: clinicInfo?.register_code || null,
          professional_specialty: clinicInfo?.specialty || null,
          professional_clinic: clinicInfo?.clinic_name || null,
        }
        if (l.status === 'pending' && l.requested_by !== user.id) {
          incoming.push(item)
        } else if (l.status === 'active' || l.status === 'ended') {
          activeOrEnded.push(item)
        }
      })

      set({
        incomingInvites: incoming,
        myProfessionals: activeOrEnded,
      })
    } catch (err) {
      console.error('Error loading patient consent data:', err)
    }
  },

  upsertClinicProfile: async (data: Partial<ProfessionalProfile>) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Não autenticado')

      const current = get().profile
      const payload = {
        user_id: user.id,
        profession: data.profession || 'Nutricionista',
        register_code: data.register_code || null,
        specialty: data.specialty || null,
        phone: data.phone || null,
        bio: data.bio || null,
        clinic_name: data.clinic_name || null,
      }

      let res
      if (current?.id) {
        res = await (supabase as any)
          .from('professional_profiles')
          .update(payload)
          .eq('user_id', user.id)
          .select()
          .single()
      } else {
        res = await (supabase as any)
          .from('professional_profiles')
          .insert(payload)
          .select()
          .single()
      }

      if (res.error) throw res.error

      set({ profile: res.data as ProfessionalProfile })
      toast.success('Consultório configurado com sucesso!')
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao salvar consultório'
      toast.error(message)
      return false
    }
  },

  checkOfflineEmail: async (email: string) => {
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { status: 'free' }
    }
    try {
      const { data, error } = await supabase.rpc('check_offline_email', {
        p_email: cleanEmail,
      })
      if (error) {
        console.error('checkOfflineEmail error:', error)
        return { status: 'free' }
      }
      // A RPC real (p_email) retorna boolean: existe/occupied.
      const exists = Boolean(data)
      return {
        status: exists ? 'already_linked' : 'free',
      } as {
        status: 'free' | 'offline_patient' | 'registered_user' | 'already_linked'
        patient_id?: string
        first_professional_id?: string
        first_professional_name?: string
        message?: string
      }
    } catch (err) {
      console.error('checkOfflineEmail unexpected error:', err)
      return { status: 'free' }
    }
  },

  saveProfessionalLocations: async (locations: CareLocation[]) => {
    const prev = get().professionalLocations
    set({ professionalLocations: locations })
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Não autenticado')

      const { error } = await (supabase as any)
        .from('profiles')
        .update({ professional_locations: (locations as any) ?? null })
        .eq('id', user.id)

      if (error) throw error
      toast.success('Locais de atendimento salvos!')
      return true
    } catch (err) {
      set({ professionalLocations: prev })
      const message = err instanceof Error ? err.message : 'Erro ao salvar locais de atendimento'
      toast.error(message)
      return false
    }
  },

  updatePatientCareLocations: async (linkId: string, careLocations: string[]) => {
    const prevPatients = get().patients
    const target = prevPatients.find((p) => p.id === linkId)
    if (!target) return false

    const updatedOfflineDetails = {
      ...(target.offline_details || {}),
      care_locations: careLocations,
    }

    // Optimistic update
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === linkId ? { ...p, offline_details: updatedOfflineDetails } : p,
      ),
    }))

    try {
      const { error } = await (supabase as any)
        .from('professional_patients')
        .update({ offline_details: updatedOfflineDetails })
        .eq('id', linkId)

      if (error) throw error
      toast.success('Locais de atendimento do paciente atualizados!')
      return true
    } catch (err) {
      set({ patients: prevPatients })
      const message = err instanceof Error ? err.message : 'Erro ao atualizar locais do paciente'
      toast.error(message)
      return false
    }
  },

  deletePatientFromPro: async (linkId: string) => {
    const prevPatients = get().patients
    const target = prevPatients.find((p) => p.id === linkId)
    if (!target) return false

    // Optimistic removal from patients list
    set((state) => ({
      patients: state.patients.filter((p) => p.id !== linkId),
    }))

    try {
      const { error } = await (supabase.rpc as any)('delete_patient_from_pro', {
        p_link_id: linkId,
      })

      if (error) throw error

      toast.success('Paciente removido da sua base de dados com sucesso.')
      return true
    } catch (err) {
      // Rollback on failure
      set({ patients: prevPatients })
      const message = err instanceof Error ? err.message : 'Erro ao remover paciente da base'
      toast.error(message)
      return false
    }
  },

  createOfflinePatient: async (data: {
    displayName: string
    email?: string
    phone?: string
    birthDate?: string
    gender?: string
    notes?: string
    careLocations?: string[]
  }) => {
    const cleanEmail = data.email ? data.email.trim().toLowerCase() : ''
    const cleanName = data.displayName.trim()

    if (!cleanName) {
      toast.error('O nome do paciente é obrigatório.')
      return { ok: false, error: 'O nome do paciente é obrigatório.' }
    }
    if (cleanEmail && !cleanEmail.includes('@')) {
      toast.error('Informe um e-mail válido.')
      return { ok: false, error: 'Informe um e-mail válido.' }
    }

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Não autenticado')

      // Call create_offline_patient RPC
      // Assinatura real: (p_professional_id, p_name, p_email, p_phone, p_birth_date).
      // notes/gender ficam apenas no offline_details do vínculo.
      const { data: newPatientId, error: rpcErr } = await supabase.rpc('create_offline_patient', {
        p_professional_id: user.id,
        p_name: cleanName,
        p_email: cleanEmail || null,
        p_phone: data.phone?.trim() || null,
        p_birth_date: data.birthDate || null,
      })

      if (rpcErr) {
        toast.error(rpcErr.message || 'Erro ao criar paciente offline.')
        return { ok: false, error: rpcErr.message }
      }

      // If careLocations were provided, update offline_details in professional_patients
      const careLocs = Array.isArray(data.careLocations) ? data.careLocations : []
      if (careLocs.length > 0) {
        try {
          const { data: currentLink } = await (supabase as any)
            .from('professional_patients')
            .select('id, offline_details')
            .eq('professional_id', user.id)
            .eq('patient_id', newPatientId)
            .maybeSingle()

          if (currentLink) {
            await (supabase as any)
              .from('professional_patients')
              .update({
                offline_details: {
                  ...((currentLink.offline_details as any) || {}),
                  care_locations: careLocs,
                },
              })
              .eq('id', currentLink.id)
          }
        } catch (locErr) {
          console.warn('Erro ao associar locais ao paciente offline:', locErr)
        }
      }

      // Optimistic update of local patients list
      const tempLink: PatientLink = {
        id: `offline-link-${Date.now()}`,
        professional_id: user.id,
        patient_id: newPatientId as string,
        status: 'active',
        requested_by: user.id,
        created_at: new Date().toISOString(),
        responded_at: new Date().toISOString(),
        granted_pages: [
          'prontuario_geral',
          'tarefas',
          'mente',
          'nutricao',
          'exercicios',
          'raio_x',
          'financas',
          'estudos',
          'historico_social',
        ],
        allow_multidisciplinary: false,
        is_offline: true,
        offline_details: {
          phone: data.phone?.trim(),
          birth_date: data.birthDate,
          gender: data.gender,
          notes: data.notes?.trim(),
          care_locations: careLocs,
          email_pending: !cleanEmail,
          created_offline_at: new Date().toISOString(),
          created_by_professional_id: user.id,
        },
        patient_name: cleanName,
        patient_email: cleanEmail,
      }

      set((state) => ({
        patients: [tempLink, ...state.patients.filter((p) => p.patient_id !== newPatientId)],
      }))

      toast.success(`Paciente offline "${cleanName}" cadastrado com sucesso!`)

      // Background reload to synchronize link id & database state
      get()
        .loadProfessionalData()
        .catch(() => {})

      return { ok: true, patientId: newPatientId }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao cadastrar paciente offline'
      toast.error(message)
      return { ok: false, error: message }
    }
  },

  setOfflinePatientEmail: async (patientId: string, email: string) => {
    const clean = email.trim().toLowerCase()
    if (!clean || !clean.includes('@')) {
      toast.error('Informe um e-mail válido.')
      return { ok: false, error: 'Informe um e-mail válido.' }
    }
    try {
      const { data, error } = await (supabase.rpc as any)('set_offline_patient_email', {
        p_patient_id: patientId,
        p_email: clean,
      })
      if (error) {
        toast.error(error.message || 'Erro ao definir e-mail do paciente.')
        return { ok: false, error: error.message }
      }
      // Optimistic update of local state
      set((state) => ({
        patients: state.patients.map((p) =>
          p.patient_id === patientId
            ? {
                ...p,
                patient_email: clean,
                offline_details: {
                  ...p.offline_details,
                  email_pending: false,
                },
              }
            : p,
        ),
      }))
      return { ok: true }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao atualizar e-mail'
      toast.error(message)
      return { ok: false, error: message }
    }
  },

  convertOfflinePatient: async (patientId: string) => {
    const prevPatients = get().patients
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session) throw new Error('Não autenticado')

      // Call manage-users edge function with action send_offline_conversion_invite
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL || 'https://vibecoding.supabase.co'}/functions/v1/manage-users`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            action: 'send_offline_conversion_invite',
            patient_id: patientId,
          }),
        },
      )

      const result = await res.json()
      if (!res.ok || !result.ok) {
        throw new Error(result.error || 'Falha ao processar conversão do paciente.')
      }

      const resData = result.data || {}

      if (resData.warning) {
        toast.warning(resData.warning)
      } else {
        toast.success(resData.message || 'Convite de conversão registrado com sucesso!')
      }

      // Reload professional data to reflect first_conversion_by in offline_details
      get()
        .loadProfessionalData()
        .catch(() => {})

      return {
        ok: true,
        isFirst: resData.is_first,
        warning: resData.warning,
        message: resData.message,
        actionLink: resData.action_link || null,
      }
    } catch (err) {
      // Rollback on failure
      set({ patients: prevPatients })
      const message = err instanceof Error ? err.message : 'Erro ao converter paciente'
      toast.error(message)
      return { ok: false, warning: message }
    }
  },

  invitePatientByEmail: async (email: string) => {
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail || !cleanEmail.includes('@')) {
      toast.error('Informe um e-mail válido.')
      return false
    }

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Não autenticado')

      // Look up target profile by email
      const { data: targetProfile, error: searchErr } = await supabase
        .from('profiles')
        .select('id, name, email')
        .eq('email', cleanEmail)
        .maybeSingle()

      if (searchErr || !targetProfile) {
        toast.error('Nenhum usuário encontrado com este e-mail no sistema.')
        return false
      }

      if (targetProfile.id === user.id) {
        toast.error('Você não pode convidar a si mesmo como paciente.')
        return false
      }

      // Check if already invited or linked
      const existing = get().patients.find((p) => p.patient_id === targetProfile.id)
      if (existing) {
        if (existing.status === 'active') {
          toast.info('Este paciente já possui vínculo ativo com você.')
          return false
        }
        if (existing.status === 'pending') {
          toast.info('Já existe um convite pendente para este paciente.')
          return false
        }
      }

      const { data: created, error: insertErr } = await (supabase as any)
        .from('professional_patients')
        .upsert(
          {
            professional_id: user.id,
            patient_id: targetProfile.id,
            status: 'pending',
            requested_by: user.id,
          },
          { onConflict: 'professional_id,patient_id' },
        )
        .select()
        .single()

      if (insertErr) throw insertErr

      const newLink: PatientLink = {
        ...(created as any),
        patient_name: (targetProfile as any).name || targetProfile.email.split('@')[0],
        patient_email: targetProfile.email,
      }

      set((state) => ({
        patients: [newLink, ...state.patients.filter((p) => p.id !== newLink.id)],
      }))

      toast.success(`Convite enviado para ${targetProfile.email}!`)
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao convidar paciente'
      toast.error(message)
      return false
    }
  },

  respondPatientInvite: async (
    linkId: string,
    accept: boolean,
    grantedPages: string[] = ['tarefas', 'prontuario_geral', 'nutricao', 'exercicios', 'raio_x'],
    allowMultidisciplinary: boolean = false,
  ) => {
    const prevIncoming = get().incomingInvites
    const prevMyProfessionals = get().myProfessionals
    const target = prevIncoming.find((l) => l.id === linkId)
    if (!target) return false

    const newStatus = accept ? 'active' : 'rejected'
    const pagesToSave = accept ? grantedPages : []

    // Optimistic
    set((state) => ({
      incomingInvites: state.incomingInvites.filter((l) => l.id !== linkId),
      myProfessionals: accept
        ? [
            {
              ...target,
              status: 'active',
              granted_pages: pagesToSave,
              allow_multidisciplinary: allowMultidisciplinary,
              responded_at: new Date().toISOString(),
            },
            ...state.myProfessionals,
          ]
        : state.myProfessionals,
    }))

    try {
      const { error } = await (supabase as any)
        .from('professional_patients')
        .update({
          status: newStatus,
          granted_pages: pagesToSave,
          allow_multidisciplinary: allowMultidisciplinary,
          responded_at: new Date().toISOString(),
        })
        .eq('id', linkId)

      if (error) throw error

      toast.success(
        accept
          ? 'Convite aceito! Seu profissional agora tem acesso às áreas liberadas.'
          : 'Convite recusado.',
      )
      return true
    } catch (err) {
      set({ incomingInvites: prevIncoming, myProfessionals: prevMyProfessionals })
      const message = err instanceof Error ? err.message : 'Erro ao responder convite'
      toast.error(message)
      return false
    }
  },

  updateGrantedPages: async (
    linkId: string,
    grantedPages: string[],
    allowMultidisciplinary?: boolean,
  ) => {
    const prevMyProfessionals = get().myProfessionals
    const target = prevMyProfessionals.find((l) => l.id === linkId)
    if (!target) return false

    const newMulti =
      typeof allowMultidisciplinary === 'boolean'
        ? allowMultidisciplinary
        : (target.allow_multidisciplinary ?? false)

    // Optimistic
    set((state) => ({
      myProfessionals: state.myProfessionals.map((l) =>
        l.id === linkId
          ? { ...l, granted_pages: grantedPages, allow_multidisciplinary: newMulti }
          : l,
      ),
    }))

    try {
      const updatePayload: {
        granted_pages: string[]
        allow_multidisciplinary?: boolean
      } = { granted_pages: grantedPages }
      if (typeof allowMultidisciplinary === 'boolean') {
        updatePayload.allow_multidisciplinary = allowMultidisciplinary
      }

      const { error } = await (supabase as any)
        .from('professional_patients')
        .update(updatePayload)
        .eq('id', linkId)

      if (error) throw error

      toast.success('Permissões de acesso atualizadas!')
      return true
    } catch (err) {
      set({ myProfessionals: prevMyProfessionals })
      const message = err instanceof Error ? err.message : 'Erro ao atualizar permissões'
      toast.error(message)
      return false
    }
  },

  endPatientLink: async (linkId: string) => {
    const prevPatients = get().patients
    const prevMyProfessionals = get().myProfessionals

    // Optimistic
    set((state) => ({
      patients: state.patients.map((p) => (p.id === linkId ? { ...p, status: 'ended' } : p)),
      myProfessionals: state.myProfessionals.map((p) =>
        p.id === linkId ? { ...p, status: 'ended' } : p,
      ),
    }))

    try {
      const { error } = await (supabase as any)
        .from('professional_patients')
        .update({
          status: 'ended',
          responded_at: new Date().toISOString(),
        })
        .eq('id', linkId)

      if (error) throw error

      toast.success('Vínculo profissional encerrado.')
      return true
    } catch (err) {
      set({ patients: prevPatients, myProfessionals: prevMyProfessionals })
      const message = err instanceof Error ? err.message : 'Erro ao encerrar vínculo'
      toast.error(message)
      return false
    }
  },

  restorePatientLink: async (linkId: string) => {
    const prevPatients = get().patients
    const prevMyProfessionals = get().myProfessionals

    // Optimistic
    set((state) => ({
      patients: state.patients.map((p) => (p.id === linkId ? { ...p, status: 'active' } : p)),
      myProfessionals: state.myProfessionals.map((p) =>
        p.id === linkId ? { ...p, status: 'active' } : p,
      ),
    }))

    try {
      const { data, error } = await (supabase.rpc as any)('restore_patient_link', {
        p_link_id: linkId,
      })

      if (error) throw error

      toast.success('Vínculo com o paciente restaurado com sucesso!')
      return true
    } catch (err) {
      set({ patients: prevPatients, myProfessionals: prevMyProfessionals })
      const message = err instanceof Error ? err.message : 'Erro ao restaurar vínculo'
      toast.error(message)
      return false
    }
  },

  createAppointment: async (data) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Não autenticado')

      const patient = get().patients.find((p) => p.patient_id === data.patient_id)
      const patientName = patient?.patient_name || 'Paciente'

      let reminderTaskId: string | null = null

      // Se solicitado lembrete, criar tarefa na agenda do próprio profissional
      if (data.createReminder) {
        try {
          // Colunas due_date/scheduled_date/energy_level/estimated_time não existem
          // na tabela tasks do banco novo: cast loose.
          const { data: createdTask, error: taskErr } = await (supabase as any)
            .from('tasks')
            .insert({
              user_id: user.id,
              title: `🔔 Lembrete: consulta com ${patientName}`,
              due_date: data.scheduled_at,
              scheduled_date: data.scheduled_at,
              priority: 'high',
              energy_level: 2,
              estimated_time: data.duration_minutes || 50,
              completed: false,
            })
            .select('id')
            .single()

          if (!taskErr && createdTask) {
            reminderTaskId = createdTask.id
          }
        } catch (taskErr) {
          console.warn('Erro ao criar lembrete de consulta na agenda:', taskErr)
        }
      }

      const payload = {
        professional_id: user.id,
        patient_id: data.patient_id,
        title: data.title || 'Consulta',
        scheduled_at: data.scheduled_at,
        duration_minutes: data.duration_minutes || 50,
        status: 'scheduled',
        notes: data.notes || null,
        location_name: data.location_name || null,
        reminder_task_id: reminderTaskId,
      }

      const { data: created, error } = await (supabase as any)
        .from('professional_appointments')
        .insert(payload)
        .select()
        .single()

      if (error) throw error

      const enriched: Appointment = {
        ...(created as any),
        patient_name: patientName,
      }

      set((state) => ({
        appointments: [...state.appointments, enriched].sort(
          (a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime(),
        ),
      }))

      toast.success('Consulta agendada com sucesso!')
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao criar consulta'
      toast.error(message)
      return false
    }
  },

  updateAppointment: async (id, data) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Não autenticado')

      const current = get().appointments.find((a) => a.id === id)
      if (!current) throw new Error('Consulta não encontrada')

      const patient = get().patients.find(
        (p) => p.patient_id === (data.patient_id || current.patient_id),
      )
      const patientName = patient?.patient_name || current.patient_name || 'Paciente'
      const scheduledAt = data.scheduled_at || current.scheduled_at
      const duration = data.duration_minutes || current.duration_minutes || 50

      let reminderTaskId = current.reminder_task_id || null

      if (data.createReminder !== undefined) {
        if (data.createReminder) {
          if (reminderTaskId) {
            // Atualizar tarefa existente
            await (supabase as any)
              .from('tasks')
              .update({
                title: `🔔 Lembrete: consulta com ${patientName}`,
                due_date: scheduledAt,
                scheduled_date: scheduledAt,
                estimated_time: duration,
              })
              .eq('id', reminderTaskId)
          } else {
            // Criar nova tarefa
            const { data: createdTask } = await (supabase as any)
              .from('tasks')
              .insert({
                user_id: user.id,
                title: `🔔 Lembrete: consulta com ${patientName}`,
                due_date: scheduledAt,
                scheduled_date: scheduledAt,
                priority: 'high',
                energy_level: 2,
                estimated_time: duration,
                completed: false,
              })
              .select('id')
              .single()

            if (createdTask) reminderTaskId = createdTask.id
          }
        } else if (reminderTaskId) {
          // Desmarcou lembrete: apagar tarefa correspondente
          await supabase.from('tasks').delete().eq('id', reminderTaskId)
          reminderTaskId = null
        }
      } else if (reminderTaskId && data.scheduled_at) {
        // Atualizar data/hora se mudou
        await (supabase as any)
          .from('tasks')
          .update({
            due_date: scheduledAt,
            scheduled_date: scheduledAt,
          })
          .eq('id', reminderTaskId)
      }

      const payload: any = {
        updated_at: new Date().toISOString(),
        reminder_task_id: reminderTaskId,
      }
      if (data.patient_id) payload.patient_id = data.patient_id
      if (data.title !== undefined) payload.title = data.title || 'Consulta'
      if (data.scheduled_at) payload.scheduled_at = data.scheduled_at
      if (data.duration_minutes !== undefined) payload.duration_minutes = data.duration_minutes
      if (data.notes !== undefined) payload.notes = data.notes || null
      if (data.location_name !== undefined) payload.location_name = data.location_name || null

      const { data: updated, error } = await (supabase as any)
        .from('professional_appointments')
        .update(payload)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      set((state) => ({
        appointments: state.appointments
          .map((a) =>
            a.id === id
              ? {
                  ...(updated as any),
                  patient_name: patientName,
                }
              : a,
          )
          .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()),
      }))

      toast.success('Consulta atualizada com sucesso!')
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao atualizar consulta'
      toast.error(message)
      return false
    }
  },

  updateAppointmentStatus: async (id, status) => {
    const prev = get().appointments
    const target = prev.find((a) => a.id === id)
    set((state) => ({
      appointments: state.appointments.map((a) => (a.id === id ? { ...a, status } : a)),
    }))

    try {
      const { error } = await supabase
        .from('professional_appointments')
        .update({ status })
        .eq('id', id)

      if (error) throw error

      // Se cancelou a consulta ou concluiu, marcar ou remover lembrete da agenda
      if (target?.reminder_task_id) {
        if (status === 'canceled' || status === 'no_show') {
          await supabase.from('tasks').delete().eq('id', target.reminder_task_id)
        } else if (status === 'done') {
          await supabase.from('tasks').update({ completed: true }).eq('id', target.reminder_task_id)
        }
      }

      toast.success('Status da consulta atualizado!')
      return true
    } catch (err) {
      set({ appointments: prev })
      const message = err instanceof Error ? err.message : 'Erro ao atualizar consulta'
      toast.error(message)
      return false
    }
  },

  deleteAppointment: async (id) => {
    const prev = get().appointments
    const target = prev.find((a) => a.id === id)
    set((state) => ({
      appointments: state.appointments.filter((a) => a.id !== id),
    }))

    try {
      // Se há tarefa de lembrete associada, excluí-la junto
      if (target?.reminder_task_id) {
        await supabase.from('tasks').delete().eq('id', target.reminder_task_id)
      }

      const { error } = await supabase.from('professional_appointments').delete().eq('id', id)
      if (error) throw error
      toast.success('Consulta removida!')
      return true
    } catch (err) {
      set({ appointments: prev })
      const message = err instanceof Error ? err.message : 'Erro ao remover consulta'
      toast.error(message)
      return false
    }
  },

  fetchPatientClinicalNotes: async (patientId: string) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return []

      const { data, error } = await (supabase as any)
        .from('professional_notes')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false })

      if (error) throw error
      const rawList = data || []
      const profIds = Array.from(
        new Set<string>(rawList.map((n: any) => n.professional_id as string)),
      )
      const namesMap = await get().getProfessionalNames(profIds)

      return rawList.map((n: any) => ({
        ...n,
        is_multidisciplinary: Boolean(n.is_multidisciplinary),
        professional_name: namesMap.get(n.professional_id) || 'Profissional',
      }))
    } catch (err) {
      console.error('Error fetching patient clinical notes:', err)
      return []
    }
  },

  createClinicalNote: async (data) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Não autenticado')

      const patient = get().patients.find((p) => p.patient_id === data.patient_id)

      const payload = {
        professional_id: user.id,
        patient_id: data.patient_id,
        appointment_id: data.appointment_id || null,
        title: data.title?.trim() ? data.title.trim() : null,
        content: data.content,
        is_multidisciplinary: Boolean(data.is_multidisciplinary),
      }

      const { data: created, error } = await (supabase as any)
        .from('professional_notes')
        .insert(payload)
        .select()
        .single()

      if (error) throw error

      const enriched: ClinicalNote = {
        ...(created as any),
        patient_name: patient?.patient_name || 'Paciente',
        is_multidisciplinary: Boolean(created?.is_multidisciplinary),
      }

      set((state) => ({
        notes: [enriched, ...state.notes],
      }))

      toast.success('Entrada de prontuário salva com sucesso!')
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao salvar entrada no prontuário'
      toast.error(message)
      return false
    }
  },

  updateClinicalNote: async (id, content, extra) => {
    const prev = get().notes
    const updatePayload: {
      content: string
      title?: string | null
      is_multidisciplinary?: boolean
    } = { content }
    if (extra?.title !== undefined) {
      updatePayload.title = extra.title && extra.title.trim() ? extra.title.trim() : null
    }
    if (extra?.is_multidisciplinary !== undefined) {
      updatePayload.is_multidisciplinary = Boolean(extra.is_multidisciplinary)
    }

    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === id
          ? {
              ...n,
              content,
              ...(extra?.title !== undefined
                ? { title: extra.title?.trim() ? extra.title.trim() : null }
                : {}),
              ...(extra?.is_multidisciplinary !== undefined
                ? { is_multidisciplinary: Boolean(extra.is_multidisciplinary) }
                : {}),
              updated_at: new Date().toISOString(),
            }
          : n,
      ),
    }))

    try {
      const { error } = await (supabase as any)
        .from('professional_notes')
        .update(updatePayload)
        .eq('id', id)

      if (error) throw error
      toast.success('Anotação atualizada!')
      return true
    } catch (err) {
      set({ notes: prev })
      const message = err instanceof Error ? err.message : 'Erro ao atualizar anotação'
      toast.error(message)
      return false
    }
  },

  deleteClinicalNote: async (id) => {
    const prev = get().notes
    set((state) => ({
      notes: state.notes.filter((n) => n.id !== id),
    }))

    try {
      const { error } = await (supabase as any).from('professional_notes').delete().eq('id', id)
      if (error) throw error
      toast.success('Anotação removida!')
      return true
    } catch (err) {
      set({ notes: prev })
      const message = err instanceof Error ? err.message : 'Erro ao remover anotação'
      toast.error(message)
      return false
    }
  },

  fetchPatientSharedData: async (patientId: string) => {
    try {
      const [goalsRes, metricsRes, examsRes, habitsRes, tasksRes] = await Promise.all([
        // Tabelas ausentes no banco novo (patient_goals, medical_exams) e colunas
        // divergentes: acesso loose via (supabase as any).
        (supabase as any).from('patient_goals').select('*').eq('user_id', patientId).maybeSingle(),
        (supabase as any)
          .from('body_metrics')
          .select('*')
          .eq('user_id', patientId)
          .order('date', { ascending: false })
          .limit(20),
        (supabase as any)
          .from('medical_exams')
          .select('*')
          .eq('user_id', patientId)
          .order('date', { ascending: false })
          .limit(20),
        (supabase as any)
          .from('habits')
          .select('id, week_days, completions')
          .eq('user_id', patientId),
        supabase.from('tasks').select('id, completed').eq('user_id', patientId),
      ])

      const metricsList = metricsRes.data || []
      const latestMetric = metricsList[0] || null

      const habits = habitsRes.data || []
      const tasks = tasksRes.data || []

      // Calculate aggregate adherence
      let totalHabitCompletions = 0
      habits.forEach((h: any) => {
        if (Array.isArray(h.completions)) {
          totalHabitCompletions += h.completions.length
        }
      })

      const completedTasksCount = tasks.filter((t: any) => t.completed).length

      return {
        patient_id: patientId,
        goals: goalsRes.data || null,
        latest_metrics: latestMetric,
        metrics_history: metricsList,
        medical_exams: examsRes.data || [],
        habits_count: habits.length,
        habits_adherence_pct:
          habits.length > 0
            ? Math.min(100, Math.round((totalHabitCompletions / (habits.length * 7 || 1)) * 100))
            : 0,
        tasks_count: tasks.length,
        tasks_completed_count: completedTasksCount,
      }
    } catch (err) {
      console.error('Error fetching patient shared data:', err)
      return null
    }
  },

  fetchPatientTarefas: async (patientId: string) => {
    try {
      const now = new Date()
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()

      const [tasksRes, habitsRes, checklistRes] = await Promise.all([
        supabase
          .from('tasks')
          .select('*')
          .eq('user_id', patientId)
          .or(`created_at.gte.${sevenDaysAgo},completed.eq.false`)
          .order('created_at', { ascending: false })
          .limit(50),
        supabase.from('habits').select('*').eq('user_id', patientId).limit(50),
        (supabase as any)
          .from('daily_checklist')
          .select('*')
          .eq('user_id', patientId)
          .order('date', { ascending: false })
          .limit(7),
      ])

      const tasks = tasksRes.data || []
      const habits = habitsRes.data || []
      const checklist = checklistRes.data || []

      const pendingCount = tasks.filter((t: any) => !t.completed).length
      const completedCount = tasks.filter((t: any) => t.completed).length

      const todayStr = now.toISOString().slice(0, 10)

      const habitsSummary = habits.map((h: any) => {
        const completions: string[] = Array.isArray(h.completions) ? h.completions : []
        const last7DaysCompletions = completions.filter((c) => {
          try {
            const d = new Date(c).getTime()
            return d >= new Date(sevenDaysAgo).getTime()
          } catch {
            return false
          }
        }).length

        // Simple streak
        let streak = 0
        const sorted = [...new Set(completions.map((d) => d.slice(0, 10)))].sort().reverse()
        let checkDate = new Date(todayStr)
        // Check if done today or yesterday to start streak
        const yesterday = new Date(checkDate)
        yesterday.setDate(yesterday.getDate() - 1)
        const yesterdayStr = yesterday.toISOString().slice(0, 10)

        if (sorted.includes(todayStr) || sorted.includes(yesterdayStr)) {
          let curr = sorted.includes(todayStr) ? new Date(todayStr) : yesterday
          while (true) {
            const cStr = curr.toISOString().slice(0, 10)
            if (sorted.includes(cStr)) {
              streak++
              curr.setDate(curr.getDate() - 1)
            } else {
              break
            }
          }
        }

        const weeklyGoal = h.weekly_goal || 7
        const weeklyProgress = Math.min(100, Math.round((last7DaysCompletions / weeklyGoal) * 100))
        const totalPossible = 7
        const completionRate = Math.min(
          100,
          Math.round((last7DaysCompletions / totalPossible) * 100),
        )

        return {
          id: h.id,
          title: h.title,
          frequency: h.frequency || 'daily',
          streak,
          completion_rate_pct: completionRate,
          weekly_progress_pct: weeklyProgress,
        }
      })

      return {
        tasks,
        habits,
        checklist,
        pending_tasks: pendingCount,
        completed_tasks: completedCount,
        recent_tasks: tasks.slice(0, 10),
        habits_summary: habitsSummary,
      }
    } catch (err) {
      console.error('Error fetching patient tarefas:', err)
      return null
    }
  },

  fetchPatientSaude: async (patientId: string) => {
    try {
      const [
        goalsRes,
        metricsRes,
        examsRes,
        mealsRes,
        metabolicRes,
        dietRes,
        recipesRes,
        workoutsRes,
      ] = await Promise.all([
        (supabase as any).from('patient_goals').select('*').eq('user_id', patientId).maybeSingle(),
        (supabase as any)
          .from('body_metrics')
          .select('*')
          .eq('user_id', patientId)
          .order('date', { ascending: false })
          .limit(50),
        (supabase as any)
          .from('medical_exams')
          .select('*')
          .eq('user_id', patientId)
          .order('date', { ascending: false })
          .limit(15),
        supabase
          .from('meal_logs')
          .select('*')
          .eq('user_id', patientId)
          .order('created_at', { ascending: false })
          .limit(10),
        (supabase as any)
          .from('metabolic_logs')
          .select('*')
          .eq('user_id', patientId)
          .order('date', { ascending: false })
          .limit(20),
        (supabase as any)
          .from('diet_plans')
          .select('*, diet_plan_items(*)')
          .eq('user_id', patientId)
          .order('order_index', { ascending: true }),
        (supabase as any)
          .from('nutrition_recipes')
          .select('*, recipe_ingredients(*, custom_foods(*))')
          .eq('user_id', patientId)
          .order('created_at', { ascending: false }),
        (supabase as any)
          .from('workout_routines')
          .select('*')
          .eq('user_id', patientId)
          .order('created_at', { ascending: false }),
      ])

      const metricsList = metricsRes.data || []
      return {
        goals: goalsRes.data || null,
        latest_metrics: metricsList[0] || null,
        metrics_history: metricsList,
        medical_exams: examsRes.data || [],
        meal_logs: mealsRes.data || [],
        metabolic_logs: metabolicRes.data || [],
        diet_plans: dietRes.data || [],
        recipes: recipesRes.data || [],
        workout_routines: workoutsRes.data || [],
      }
    } catch (err) {
      console.error('Error fetching patient saude:', err)
      return null
    }
  },

  fetchPatientFinancas: async (patientId: string) => {
    try {
      const now = new Date()
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
      const lastDayOfMonth = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0,
        23,
        59,
        59,
      ).toISOString()

      const [accountsRes, txRes, invRes, billingsRes] = await Promise.all([
        (supabase as any).from('bank_accounts').select('*').eq('user_id', patientId),
        supabase
          .from('transactions')
          .select('*')
          .eq('user_id', patientId)
          .gte('date', firstDayOfMonth)
          .lte('date', lastDayOfMonth)
          .order('date', { ascending: false })
          .limit(100),
        (supabase as any).from('investments').select('*').eq('user_id', patientId),
        (supabase as any)
          .from('billings')
          .select('*')
          .eq('user_id', patientId)
          .eq('status', 'pending')
          .order('due_date', { ascending: true })
          .limit(20),
      ])

      const accounts = accountsRes.data || []
      const transactions = txRes.data || []
      const investments = invRes.data || []
      const billings = billingsRes.data || []

      let monthlyIncome = 0
      let monthlyExpense = 0
      transactions.forEach((t: any) => {
        const amt = Number(t.amount) || 0
        if (t.type === 'income') monthlyIncome += amt
        if (t.type === 'expense') monthlyExpense += amt
      })

      let totalInvested = 0
      let totalCurrentInvested = 0
      investments.forEach((inv: any) => {
        totalInvested += Number(inv.invested_amount || inv.initial_amount || 0)
        totalCurrentInvested += Number(inv.current_amount || 0)
      })

      const pendingBillingsTotal = billings.reduce(
        (acc: number, b: any) => acc + (Number(b.amount) || 0),
        0,
      )

      return {
        bank_accounts: accounts,
        recent_transactions: transactions.slice(0, 10),
        monthly_income: monthlyIncome,
        monthly_expense: monthlyExpense,
        balance: monthlyIncome - monthlyExpense,
        total_invested: totalInvested,
        total_current_invested: totalCurrentInvested,
        investments,
        pending_billings: billings,
        pending_billings_total: pendingBillingsTotal,
      }
    } catch (err) {
      console.error('Error fetching patient financas:', err)
      return null
    }
  },

  fetchPatientEstudos: async (patientId: string) => {
    try {
      const [notebooksRes, notesRes, decksRes, flashcardsRes, reviewsRes] = await Promise.all([
        (supabase as any)
          .from('notebooks')
          .select('*')
          .eq('user_id', patientId)
          .order('created_at', { ascending: false }),
        (supabase as any)
          .from('notes')
          .select('id, notebook_id, title, emoji, created_at, updated_at')
          .eq('user_id', patientId)
          .order('updated_at', { ascending: false })
          .limit(20),
        // decks/flashcards no banco novo não têm user_id: acesso loose via (supabase as any).
        (supabase as any)
          .from('decks')
          .select('*')
          .eq('user_id', patientId)
          .order('created_at', { ascending: false }),
        (supabase as any).from('flashcards').select('id, deck_id').eq('user_id', patientId),
        supabase
          .from('review_logs')
          .select('*')
          .eq('user_id', patientId)
          .order('reviewed_at', { ascending: false })
          .limit(20),
      ])

      return {
        notebooks: notebooksRes.data || [],
        notes: notesRes.data || [],
        decks: decksRes.data || [],
        flashcards_count: (flashcardsRes.data || []).length,
        review_logs_count: (reviewsRes.data || []).length,
        recent_reviews: (reviewsRes.data || []).slice(0, 10),
      }
    } catch (err) {
      console.error('Error fetching patient estudos:', err)
      return null
    }
  },

  fetchPatientMente: async (patientId: string) => {
    try {
      const [metricsRes, journalsRes, eventsRes] = await Promise.all([
        (supabase as any)
          .from('body_metrics')
          .select(
            'id, date, mood, stress_level, sadness_level, anxiety_level, sleep_quality, mental_triggers, created_at',
          )
          .eq('user_id', patientId)
          .or(
            'sadness_level.not.is.null,mood.not.is.null,stress_level.not.is.null,anxiety_level.not.is.null',
          )
          .order('created_at', { ascending: false }),
        // mind_journals no banco novo usa notes (não content): acesso loose.
        (supabase as any)
          .from('mind_journals')
          .select('id, content, created_at')
          .eq('user_id', patientId)
          .order('created_at', { ascending: false }),
        supabase
          .from('mind_events')
          .select('id, description, created_at')
          .eq('user_id', patientId)
          .order('created_at', { ascending: false }),
      ])

      const rawMetrics = metricsRes.data || []
      // Deduplicate by day, identical logic to fetchMentalHealthLogs
      const uniqueByDate = new Map<string, any>()
      rawMetrics.forEach((d: any) => {
        const dateStr = (d.date || d.created_at || '').split('T')[0]
        if (!uniqueByDate.has(dateStr)) {
          uniqueByDate.set(dateStr, d)
        }
      })

      const evaluations: PatientMenteEvaluation[] = Array.from(uniqueByDate.values())
        .map((d: any) => ({
          id: d.id,
          date: (d.date || d.created_at || '').split('T')[0],
          mood: Number(d.mood) || 3,
          stress_level: Number(d.stress_level) || 3,
          anxiety_level: Number(d.anxiety_level) || 0,
          sadness_level: Number(d.sadness_level) || 0,
          sleep_quality: Number(d.sleep_quality) || 3,
          mental_triggers: d.mental_triggers || '',
          created_at: d.created_at,
        }))
        .sort((a, b) => b.date.localeCompare(a.date))

      const journals = (journalsRes.data || []).map((j: any) => ({
        id: j.id,
        content: j.content || '',
        created_at: j.created_at,
        date: (j.created_at || '').split('T')[0],
      }))

      const events = (eventsRes.data || []).map((e: any) => ({
        id: e.id,
        description: e.description || '',
        created_at: e.created_at,
        date: (e.created_at || '').split('T')[0],
      }))

      const latest = evaluations[0] || null

      const now = new Date()
      const cutoff7d = new Date(now.getTime() - 7 * 86400000).toISOString().split('T')[0]
      const cutoff30d = new Date(now.getTime() - 30 * 86400000).toISOString().split('T')[0]

      const evals7d = evaluations.filter((e) => e.date >= cutoff7d)
      const evals30d = evaluations.filter((e) => e.date >= cutoff30d)

      const calcAvg = (list: PatientMenteEvaluation[]) => {
        if (list.length === 0) return null
        const sum = list.reduce(
          (acc, cur) => ({
            mood: acc.mood + cur.mood,
            stress: acc.stress + cur.stress_level,
            anxiety: acc.anxiety + cur.anxiety_level,
            sadness: acc.sadness + cur.sadness_level,
            sleep: acc.sleep + cur.sleep_quality,
          }),
          { mood: 0, stress: 0, anxiety: 0, sadness: 0, sleep: 0 },
        )
        const count = list.length
        return {
          mood: Number((sum.mood / count).toFixed(1)),
          stress: Number((sum.stress / count).toFixed(1)),
          anxiety: Number((sum.anxiety / count).toFixed(1)),
          sadness: Number((sum.sadness / count).toFixed(1)),
          sleep: Number((sum.sleep / count).toFixed(1)),
        }
      }

      return {
        evaluations,
        journals,
        events,
        latest_evaluation: latest,
        averages_7d: calcAvg(evals7d),
        averages_30d: calcAvg(evals30d),
      }
    } catch (err) {
      console.error('Error fetching patient mente:', err)
      return null
    }
  },

  fetchPatientMultidisciplinaryScopes: async (patientId: string) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return { allowMultidisciplinary: false, activeScopes: [] }

      // Fetch all active links for this patient
      const { data: links } = await (supabase as any)
        .from('professional_patients')
        .select('id, professional_id, patient_id, status, granted_pages, allow_multidisciplinary')
        .eq('patient_id', patientId)
        .eq('status', 'active')

      if (!links || links.length === 0) {
        return { allowMultidisciplinary: false, activeScopes: [] }
      }

      // Check if current professional is linked
      const myLink = links.find((l: any) => l.professional_id === user.id)
      if (!myLink) {
        return { allowMultidisciplinary: false, activeScopes: [] }
      }

      // The patient opted into multidisciplinary if any active link has allow_multidisciplinary true
      const allowMultidisciplinary = links.some((l: any) => Boolean(l.allow_multidisciplinary))

      // Collect all professional IDs
      const profIds = Array.from(
        new Set<string>(links.map((l: any) => l.professional_id as string)),
      )
      const namesCache = await get().getProfessionalNames(profIds)

      // Normalize helper
      const normalize = (pages: string[]): string[] => {
        const out: string[] = []
        for (const p of pages || []) {
          if (p === 'saude') {
            out.push('prontuario_geral', 'nutricao', 'exercicios', 'raio_x')
          } else {
            out.push(p)
          }
        }
        return Array.from(new Set(out))
      }

      const activeScopes: {
        scope: string
        professionalId: string
        professionalName: string
        isDirectGrant: boolean
      }[] = []

      // Direct scopes for current professional
      const myScopes = normalize(myLink.granted_pages || [])
      const myName = namesCache.get(user.id) || 'Você'
      for (const sc of myScopes) {
        activeScopes.push({
          scope: sc,
          professionalId: user.id,
          professionalName: myName,
          isDirectGrant: true,
        })
      }

      // If multidisciplinary is allowed, add scopes from other professionals as read-only
      if (allowMultidisciplinary) {
        const otherLinks = links.filter((l: any) => l.professional_id !== user.id)
        for (const oLink of otherLinks) {
          const otherScopes = normalize(oLink.granted_pages || [])
          const otherName = namesCache.get(oLink.professional_id) || 'Profissional'
          for (const sc of otherScopes) {
            // Only add if not already directly granted to current user
            if (!activeScopes.some((s) => s.scope === sc)) {
              activeScopes.push({
                scope: sc,
                professionalId: oLink.professional_id,
                professionalName: otherName,
                isDirectGrant: false,
              })
            }
          }
        }
      }

      return {
        allowMultidisciplinary,
        activeScopes,
      }
    } catch (e) {
      console.error('Error fetching multidisciplinary scopes:', e)
      return { allowMultidisciplinary: false, activeScopes: [] }
    }
  },
}))
