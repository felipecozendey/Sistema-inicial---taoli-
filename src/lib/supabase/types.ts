// AVOID UPDATING THIS FILE DIRECTLY. It is automatically generated.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '17.2'
  }
  public: {
    Tables: {
      ai_config: {
        Row: {
          ai_enabled: boolean
          features_enabled: Json
          id: string
          quota_common_daily: number
          quota_common_monthly: number
          quota_pro_daily: number
          quota_pro_monthly: number
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          ai_enabled?: boolean
          features_enabled?: Json
          id?: string
          quota_common_daily?: number
          quota_common_monthly?: number
          quota_pro_daily?: number
          quota_pro_monthly?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          ai_enabled?: boolean
          features_enabled?: Json
          id?: string
          quota_common_daily?: number
          quota_common_monthly?: number
          quota_pro_daily?: number
          quota_pro_monthly?: number
          updated_at?: string
          updated_by?: string | null
        }
      }
      ai_pricing: {
        Row: {
          input_usd_per_1k: number
          model: string
          output_usd_per_1k: number
          provider: string
          updated_at: string
        }
        Insert: {
          input_usd_per_1k?: number
          model: string
          output_usd_per_1k?: number
          provider: string
          updated_at?: string
        }
        Update: {
          input_usd_per_1k?: number
          model?: string
          output_usd_per_1k?: number
          provider?: string
          updated_at?: string
        }
      }
      ai_provider_settings: {
        Row: {
          api_key_encrypted: string | null
          base_url: string
          default_model: string
          display_name: string
          enabled: boolean
          id: string
          provider: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          api_key_encrypted?: string | null
          base_url: string
          default_model: string
          display_name: string
          enabled?: boolean
          id?: string
          provider: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          api_key_encrypted?: string | null
          base_url?: string
          default_model?: string
          display_name?: string
          enabled?: boolean
          id?: string
          provider?: string
          updated_at?: string
          updated_by?: string | null
        }
      }
      ai_usage_logs: {
        Row: {
          completion_tokens: number | null
          cost_usd: number | null
          created_at: string
          error_message: string | null
          feature: string
          id: string
          model: string | null
          prompt_tokens: number | null
          provider: string
          status: string
          total_tokens: number | null
          user_id: string | null
        }
        Insert: {
          completion_tokens?: number | null
          cost_usd?: number | null
          created_at?: string
          error_message?: string | null
          feature: string
          id?: string
          model?: string | null
          prompt_tokens?: number | null
          provider: string
          status: string
          total_tokens?: number | null
          user_id?: string | null
        }
        Update: {
          completion_tokens?: number | null
          cost_usd?: number | null
          created_at?: string
          error_message?: string | null
          feature?: string
          id?: string
          model?: string | null
          prompt_tokens?: number | null
          provider?: string
          status?: string
          total_tokens?: number | null
          user_id?: string | null
        }
      }
      body_metrics: {
        Row: {
          abdomen_cm: number | null
          arm_cm: number | null
          basal_metabolism_kcal: number | null
          body_fat_pct: number | null
          body_water_pct: number | null
          bone_mass_kg: number | null
          calf_cm: number | null
          chest_cm: number | null
          created_at: string
          forearm_cm: number | null
          glutes_cm: number | null
          height_cm: number | null
          hip_cm: number | null
          id: string
          metabolic_age: number | null
          muscle_mass_kg: number | null
          neck_cm: number | null
          notes: string | null
          recorded_at: string
          shoulder_cm: number | null
          thigh_cm: number | null
          user_id: string
          visceral_fat: number | null
          waist_cm: number | null
          weight_kg: number | null
        }
        Insert: {
          abdomen_cm?: number | null
          arm_cm?: number | null
          basal_metabolism_kcal?: number | null
          body_fat_pct?: number | null
          body_water_pct?: number | null
          bone_mass_kg?: number | null
          calf_cm?: number | null
          chest_cm?: number | null
          created_at?: string
          forearm_cm?: number | null
          glutes_cm?: number | null
          height_cm?: number | null
          hip_cm?: number | null
          id?: string
          metabolic_age?: number | null
          muscle_mass_kg?: number | null
          neck_cm?: number | null
          notes?: string | null
          recorded_at?: string
          shoulder_cm?: number | null
          thigh_cm?: number | null
          user_id: string
          visceral_fat?: number | null
          waist_cm?: number | null
          weight_kg?: number | null
        }
        Update: {
          abdomen_cm?: number | null
          arm_cm?: number | null
          basal_metabolism_kcal?: number | null
          body_fat_pct?: number | null
          body_water_pct?: number | null
          bone_mass_kg?: number | null
          calf_cm?: number | null
          chest_cm?: number | null
          created_at?: string
          forearm_cm?: number | null
          glutes_cm?: number | null
          height_cm?: number | null
          hip_cm?: number | null
          id?: string
          metabolic_age?: number | null
          muscle_mass_kg?: number | null
          neck_cm?: number | null
          notes?: string | null
          recorded_at?: string
          shoulder_cm?: number | null
          thigh_cm?: number | null
          user_id?: string
          visceral_fat?: number | null
          waist_cm?: number | null
          weight_kg?: number | null
        }
      }
      bowel_logs: {
        Row: {
          bristol_type: number | null
          color: string | null
          created_at: string
          id: string
          notes: string | null
          recorded_at: string
          user_id: string
          volume: string | null
        }
        Insert: {
          bristol_type?: number | null
          color?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          recorded_at?: string
          user_id: string
          volume?: string | null
        }
        Update: {
          bristol_type?: number | null
          color?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          recorded_at?: string
          user_id?: string
          volume?: string | null
        }
      }
      custom_foods: {
        Row: {
          brand: string | null
          calories: number
          carbs: number
          category: string | null
          created_at: string
          fat: number
          fiber: number | null
          id: string
          name: string
          protein: number
          serving_size: number | null
          serving_unit: string | null
          sodium: number | null
          user_id: string
        }
        Insert: {
          brand?: string | null
          calories?: number
          carbs?: number
          category?: string | null
          created_at?: string
          fat?: number
          fiber?: number | null
          id?: string
          name: string
          protein?: number
          serving_size?: number | null
          serving_unit?: string | null
          sodium?: number | null
          user_id: string
        }
        Update: {
          brand?: string | null
          calories?: number
          carbs?: number
          category?: string | null
          created_at?: string
          fat?: number
          fiber?: number | null
          id?: string
          name?: string
          protein?: number
          serving_size?: number | null
          serving_unit?: string | null
          sodium?: number | null
          user_id?: string
        }
      }
      decks: {
        Row: {
          color: string
          created_at: string
          emoji: string
          id: string
          title: string
        }
        Insert: {
          color?: string
          created_at?: string
          emoji?: string
          id?: string
          title: string
        }
        Update: {
          color?: string
          created_at?: string
          emoji?: string
          id?: string
          title?: string
        }
      }
      finance_categories: {
        Row: {
          color: string
          created_at: string
          icon: string
          id: string
          name: string
          type: string
          user_id: string
        }
        Insert: {
          color?: string
          created_at?: string
          icon?: string
          id?: string
          name: string
          type: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          icon?: string
          id?: string
          name?: string
          type?: string
          user_id?: string
        }
      }
      flashcards: {
        Row: {
          back: string
          created_at: string
          deck_id: string
          ease_factor: number
          front: string
          id: string
          interval: number
          next_review_date: string
          note_id: string | null
        }
        Insert: {
          back: string
          created_at?: string
          deck_id: string
          ease_factor?: number
          front: string
          id?: string
          interval?: number
          next_review_date?: string
          note_id?: string | null
        }
        Update: {
          back?: string
          created_at?: string
          deck_id?: string
          ease_factor?: number
          front?: string
          id?: string
          interval?: number
          next_review_date?: string
          note_id?: string | null
        }
      }
      follows: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
          id: string
        }
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
          id?: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
          id?: string
        }
      }
      foods: {
        Row: {
          brand: string | null
          calories: number
          carbs: number
          category: string | null
          created_at: string
          created_by: string | null
          fat: number
          fiber: number | null
          id: string
          is_custom: boolean
          is_global: boolean
          name: string
          protein: number
          serving_size: number | null
          serving_unit: string | null
          sodium: number | null
        }
        Insert: {
          brand?: string | null
          calories?: number
          carbs?: number
          category?: string | null
          created_at?: string
          created_by?: string | null
          fat?: number
          fiber?: number | null
          id?: string
          is_custom?: boolean
          is_global?: boolean
          name: string
          protein?: number
          serving_size?: number | null
          serving_unit?: string | null
          sodium?: number | null
        }
        Update: {
          brand?: string | null
          calories?: number
          carbs?: number
          category?: string | null
          created_at?: string
          created_by?: string | null
          fat?: number
          fiber?: number | null
          id?: string
          is_custom?: boolean
          is_global?: boolean
          name?: string
          protein?: number
          serving_size?: number | null
          serving_unit?: string | null
          sodium?: number | null
        }
      }
      global_exercises: {
        Row: {
          created_at: string
          description: string | null
          equipment: string | null
          id: string
          is_active: boolean
          muscle_group: string
          name: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          equipment?: string | null
          id?: string
          is_active?: boolean
          muscle_group: string
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          equipment?: string | null
          id?: string
          is_active?: boolean
          muscle_group?: string
          name?: string
        }
      }
      habits: {
        Row: {
          created_at: string
          days_of_week: number[] | null
          frequency: string
          icon: string
          id: string
          name: string
          reminder_time: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          days_of_week?: number[] | null
          frequency?: string
          icon?: string
          id?: string
          name: string
          reminder_time?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          days_of_week?: number[] | null
          frequency?: string
          icon?: string
          id?: string
          name?: string
          reminder_time?: string | null
          user_id?: string
        }
      }
      jiu_categories: {
        Row: {
          created_at: string
          icon: string
          id: string
          name: string
          order_index: number
          slug: string
        }
        Insert: {
          created_at?: string
          icon?: string
          id?: string
          name: string
          order_index?: number
          slug: string
        }
        Update: {
          created_at?: string
          icon?: string
          id?: string
          name?: string
          order_index?: number
          slug?: string
        }
      }
      jiu_techniques: {
        Row: {
          category_id: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          notes: string | null
          user_id: string | null
          video_url: string | null
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          notes?: string | null
          user_id?: string | null
          video_url?: string | null
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          notes?: string | null
          user_id?: string | null
          video_url?: string | null
        }
      }
      jiu_trainings: {
        Row: {
          created_at: string
          duration_minutes: number | null
          id: string
          intensity: string | null
          notes: string | null
          training_date: string
          user_id: string
        }
        Insert: {
          created_at?: string
          duration_minutes?: number | null
          id?: string
          intensity?: string | null
          notes?: string | null
          training_date?: string
          user_id: string
        }
        Update: {
          created_at?: string
          duration_minutes?: number | null
          id?: string
          intensity?: string | null
          notes?: string | null
          training_date?: string
          user_id?: string
        }
      }
      meal_logs: {
        Row: {
          calories: number | null
          carbs: number | null
          created_at: string
          fat: number | null
          food_id: string | null
          food_name: string | null
          id: string
          logged_at: string
          meal_type: string
          protein: number | null
          quantity: number | null
          unit: string | null
          user_id: string
        }
        Insert: {
          calories?: number | null
          carbs?: number | null
          created_at?: string
          fat?: number | null
          food_id?: string | null
          food_name?: string | null
          id?: string
          logged_at?: string
          meal_type: string
          protein?: number | null
          quantity?: number | null
          unit?: string | null
          user_id: string
        }
        Update: {
          calories?: number | null
          carbs?: number | null
          created_at?: string
          fat?: number | null
          food_id?: string | null
          food_name?: string | null
          id?: string
          logged_at?: string
          meal_type?: string
          protein?: number | null
          quantity?: number | null
          unit?: string | null
          user_id?: string
        }
      }
      metabolic_logs: {
        Row: {
          activity: string
          calories_burned: number | null
          created_at: string
          duration_minutes: number | null
          id: string
          intensity: string | null
          logged_at: string
          user_id: string
        }
        Insert: {
          activity: string
          calories_burned?: number | null
          created_at?: string
          duration_minutes?: number | null
          id?: string
          intensity?: string | null
          logged_at?: string
          user_id: string
        }
        Update: {
          activity?: string
          calories_burned?: number | null
          created_at?: string
          duration_minutes?: number | null
          id?: string
          intensity?: string | null
          logged_at?: string
          user_id?: string
        }
      }
      mind_events: {
        Row: {
          created_at: string
          description: string | null
          event_date: string
          event_type: string
          id: string
          intensity: number | null
          title: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          event_date?: string
          event_type: string
          id?: string
          intensity?: number | null
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          event_date?: string
          event_type?: string
          id?: string
          intensity?: number | null
          title?: string
          user_id?: string
        }
      }
      mind_journals: {
        Row: {
          appetite: string | null
          concentration: string | null
          created_at: string
          energy: string | null
          id: string
          journal_date: string
          mood: string | null
          notes: string | null
          sadness: string | null
          sleep_quality: string | null
          user_id: string
        }
        Insert: {
          appetite?: string | null
          concentration?: string | null
          created_at?: string
          energy?: string | null
          id?: string
          journal_date?: string
          mood?: string | null
          notes?: string | null
          sadness?: string | null
          sleep_quality?: string | null
          user_id: string
        }
        Update: {
          appetite?: string | null
          concentration?: string | null
          created_at?: string
          energy?: string | null
          id?: string
          journal_date?: string
          mood?: string | null
          notes?: string | null
          sadness?: string | null
          sleep_quality?: string | null
          user_id?: string
        }
      }
      note_references: {
        Row: {
          created_at: string
          id: string
          source_note_id: string
          target_note_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          source_note_id: string
          target_note_id: string
        }
        Update: {
          created_at?: string
          id?: string
          source_note_id?: string
          target_note_id?: string
        }
      }
      post_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
      }
      post_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
      }
      posts: {
        Row: {
          content: string
          created_at: string
          id: string
          image_url: string | null
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          image_url?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          image_url?: string | null
          user_id?: string
        }
      }
      professional_appointments: {
        Row: {
          appointment_date: string
          created_at: string
          duration_minutes: number
          id: string
          location_name: string | null
          notes: string | null
          patient_link_id: string
          professional_id: string
          reminder_task_id: string | null
          status: string
          title: string | null
          updated_at: string
        }
        Insert: {
          appointment_date: string
          created_at?: string
          duration_minutes?: number
          id?: string
          location_name?: string | null
          notes?: string | null
          patient_link_id: string
          professional_id: string
          reminder_task_id?: string | null
          status?: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          appointment_date?: string
          created_at?: string
          duration_minutes?: number
          id?: string
          location_name?: string | null
          notes?: string | null
          patient_link_id?: string
          professional_id?: string
          reminder_task_id?: string | null
          status?: string
          title?: string | null
          updated_at?: string
        }
      }
      professional_locations: {
        Row: {
          address: string | null
          created_at: string
          id: string
          is_active: boolean
          name: string
          professional_id: string
        }
        Insert: {
          address?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          professional_id: string
        }
        Update: {
          address?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          professional_id?: string
        }
      }
      professional_notes: {
        Row: {
          appointment_id: string | null
          content: string
          created_at: string
          id: string
          location_name: string | null
          note_type: string
          patient_link_id: string
          professional_id: string
          title: string | null
          updated_at: string
        }
        Insert: {
          appointment_id?: string | null
          content: string
          created_at?: string
          id?: string
          location_name?: string | null
          note_type?: string
          patient_link_id: string
          professional_id: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          appointment_id?: string | null
          content?: string
          created_at?: string
          id?: string
          location_name?: string | null
          note_type?: string
          patient_link_id?: string
          professional_id?: string
          title?: string | null
          updated_at?: string
        }
      }
      professional_patients: {
        Row: {
          created_at: string
          is_multidisciplinary: boolean
          offline_patient_synthetic_email: string | null
          patient_birth_date: string | null
          patient_email: string | null
          patient_id: string | null
          patient_name: string
          patient_phone: string | null
          professional_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          is_multidisciplinary?: boolean
          offline_patient_synthetic_email?: string | null
          patient_birth_date?: string | null
          patient_email?: string | null
          patient_id?: string | null
          patient_name: string
          patient_phone?: string | null
          professional_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          is_multidisciplinary?: boolean
          offline_patient_synthetic_email?: string | null
          patient_birth_date?: string | null
          patient_email?: string | null
          patient_id?: string | null
          patient_name?: string
          patient_phone?: string | null
          professional_id?: string
          status?: string
          updated_at?: string
        }
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          email: string | null
          id: string
          is_admin: boolean
          is_professional: boolean
          name: string | null
          role: string
          status: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          id: string
          is_admin?: boolean
          is_professional?: boolean
          name?: string | null
          role?: string
          status?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          id?: string
          email?: string | null
          is_admin?: boolean
          is_professional?: boolean
          name?: string | null
          role?: string
          status?: string
          updated_at?: string
        }
      }
      review_logs: {
        Row: {
          created_at: string
          ease_factor: number | null
          flashcard_id: string
          id: string
          interval_days: number | null
          quality: number
          reviewed_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          ease_factor?: number | null
          flashcard_id: string
          id?: string
          interval_days?: number | null
          quality: number
          reviewed_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          ease_factor?: number | null
          flashcard_id?: string
          id?: string
          interval_days?: number | null
          quality?: number
          reviewed_at?: string
          user_id?: string
        }
      }
      site_settings: {
        Row: {
          data: Json
          id: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          data?: Json
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          data?: Json
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
      }
      task_settings: {
        Row: {
          created_at: string
          id: string
          settings: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          settings?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          settings?: Json
          updated_at?: string
          user_id?: string
        }
      }
      tasks: {
        Row: {
          completed: boolean
          created_at: string
          date: string | null
          days_of_week: number[] | null
          description: string | null
          frequency: string | null
          id: string
          notes: string | null
          priority: string | null
          recurrence: string | null
          tag_ids: string[] | null
          tags: string[] | null
          time: string | null
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          created_at?: string
          date?: string | null
          days_of_week?: number[] | null
          description?: string | null
          frequency?: string | null
          id?: string
          notes?: string | null
          priority?: string | null
          recurrence?: string | null
          tag_ids?: string[] | null
          tags?: string[] | null
          time?: string | null
          title: string
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          date?: string | null
          days_of_week?: number[] | null
          description?: string | null
          frequency?: string | null
          id?: string
          notes?: string | null
          priority?: string | null
          recurrence?: string | null
          tag_ids?: string[] | null
          tags?: string[] | null
          time?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
      }
      transactions: {
        Row: {
          account_id: string | null
          amount: number
          category: string | null
          created_at: string
          date: string
          description: string
          id: string
          installments: number | null
          is_fixed: boolean
          is_recurring: boolean
          notes: string | null
          payment_method: string | null
          subcategory: string | null
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          account_id?: string | null
          amount: number
          category?: string | null
          created_at?: string
          date?: string
          description: string
          id?: string
          installments?: number | null
          is_fixed?: boolean
          is_recurring?: boolean
          notes?: string | null
          payment_method?: string | null
          subcategory?: string | null
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string | null
          amount?: number
          category?: string | null
          created_at?: string
          date?: string
          description?: string
          id?: string
          installments?: number | null
          is_fixed?: boolean
          is_recurring?: boolean
          notes?: string | null
          payment_method?: string | null
          subcategory?: string | null
          type?: string
          updated_at?: string
          user_id?: string
        }
      }
      urine_logs: {
        Row: {
          color: string | null
          created_at: string
          frequency: number | null
          id: string
          notes: string | null
          recorded_at: string
          user_id: string
          volume: string | null
        }
        Insert: {
          color?: string | null
          created_at?: string
          frequency?: number | null
          id?: string
          notes?: string | null
          recorded_at?: string
          user_id: string
          volume?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string
          frequency?: number | null
          id?: string
          notes?: string | null
          recorded_at?: string
          user_id?: string
          volume?: string | null
        }
      }
      vital_signs: {
        Row: {
          created_at: string
          diastolic: number | null
          glucose: number | null
          heart_rate: number | null
          id: string
          o2_saturation: number | null
          recorded_at: string
          systolic: number | null
          temperature: number | null
          user_id: string
        }
        Insert: {
          created_at?: string
          diastolic?: number | null
          glucose?: number | null
          heart_rate?: number | null
          id?: string
          o2_saturation?: number | null
          recorded_at?: string
          systolic?: number | null
          temperature?: number | null
          user_id?: string
        }
        Update: {
          created_at?: string
          diastolic?: number | null
          glucose?: number | null
          heart_rate?: number | null
          id?: string
          o2_saturation?: number | null
          recorded_at?: string
          systolic?: number | null
          temperature?: number | null
          user_id?: string
        }
      }
      workout_exercises: {
        Row: {
          created_at: string
          id: string
          name: string
          notes: string | null
          order_index: number | null
          reps: number | null
          session_id: string
          sets: number | null
          weight_kg: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          order_index?: number | null
          reps?: number | null
          session_id: string
          sets?: number | null
          weight_kg?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          order_index?: number | null
          reps?: number | null
          session_id?: string
          sets?: number | null
          weight_kg?: number | null
        }
      }
      workout_plans: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          user_id?: string
        }
      }
      workout_sessions: {
        Row: {
          created_at: string
          finished_at: string | null
          id: string
          name: string | null
          notes: string | null
          plan_id: string | null
          started_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          finished_at?: string | null
          id?: string
          name?: string | null
          notes?: string | null
          plan_id?: string | null
          started_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          finished_at?: string | null
          id?: string
          name?: string | null
          notes?: string | null
          plan_id?: string | null
          started_at?: string
          user_id?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_offline_email: { Args: { p_email: string }; Returns: boolean }
      convert_offline_patient: { Args: { p_link_id: string; p_email: string }; Returns: undefined }
      create_offline_patient: {
        Args: {
          p_professional_id: string
          p_name: string
          p_email?: string
          p_phone?: string
          p_birth_date?: string
        }
        Returns: string
      }
      delete_patient_from_pro: { Args: { p_link_id: string }; Returns: undefined }
      handle_new_user: { Args: Record<string, never>; Returns: undefined }
      is_master: { Args: Record<string, never>; Returns: boolean }
      restore_patient_link: { Args: { p_link_id: string }; Returns: undefined }
      set_offline_patient_email: {
        Args: { p_link_id: string; p_email: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema['Enums']
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Enums']
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Enums']
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
