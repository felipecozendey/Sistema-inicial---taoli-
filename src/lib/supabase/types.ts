// AVOID UPDATING THIS FILE DIRECTLY. It is automatically generated.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      ai_config: {
        Row: {
          ai_enabled: boolean
          features_enabled: NonNullable<Json>
          id: string
          quota_common_daily: number
          quota_common_monthly: number
          quota_pro_daily: number
          quota_pro_monthly: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          ai_enabled?: boolean
          features_enabled?: NonNullable<Json>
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
          features_enabled?: NonNullable<Json>
          id?: string
          quota_common_daily?: number
          quota_common_monthly?: number
          quota_pro_daily?: number
          quota_pro_monthly?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      ai_pricing: {
        Row: {
          input_usd_per_1k: number
          model: string
          output_usd_per_1k: number
          provider: string
          updated_at: string
        }
        ComputedFields: never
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
        Relationships: []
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
        ComputedFields: never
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
        Relationships: []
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
        ComputedFields: never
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
        Relationships: []
      }
      app_config: {
        Row: {
          config_key: string
          config_value: NonNullable<Json>
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          config_key: string
          config_value?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          config_key?: string
          config_value?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      bank_accounts: {
        Row: {
          account_type: string
          color: string
          created_at: string
          id: string
          initial_balance: number
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          color?: string
          created_at?: string
          id?: string
          initial_balance?: number
          name: string
          user_id: string
        }
        Update: {
          account_type?: string
          color?: string
          created_at?: string
          id?: string
          initial_balance?: number
          name?: string
          user_id?: string
        }
        Relationships: []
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
        ComputedFields: never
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
        Relationships: []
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
        ComputedFields: never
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
        Relationships: []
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
        ComputedFields: never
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
        Relationships: []
      }
      daily_checklist: {
        Row: {
          created_at: string
          date: string
          id: string
          items: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date?: string
          id?: string
          items?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          items?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      decks: {
        Row: {
          color: string
          created_at: string
          emoji: string
          id: string
          title: string
        }
        ComputedFields: never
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
        Relationships: []
      }
      diet_plan_items: {
        Row: {
          allergens: string | null
          calories: number
          carbs_g: number
          created_at: string
          description: string
          fat_g: number
          fibers_g: number
          id: string
          plan_id: string
          protein_g: number
          quantity: string
          sodium_mg: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allergens?: string | null
          calories?: number
          carbs_g?: number
          created_at?: string
          description?: string
          fat_g?: number
          fibers_g?: number
          id?: string
          plan_id: string
          protein_g?: number
          quantity?: string
          sodium_mg?: number
          updated_at?: string
        }
        Update: {
          allergens?: string | null
          calories?: number
          carbs_g?: number
          created_at?: string
          description?: string
          fat_g?: number
          fibers_g?: number
          id?: string
          plan_id?: string
          protein_g?: number
          quantity?: string
          sodium_mg?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "diet_plan_items_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "diet_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      diet_plans: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
          order_index: number
          time: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          order_index?: number
          time?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          order_index?: number
          time?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      fasting_logs: {
        Row: {
          actual_hours: number | null
          completed: boolean
          created_at: string
          end_time: string | null
          feeling: string
          id: string
          start_time: string
          target_hours: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actual_hours?: number | null
          completed?: boolean
          created_at?: string
          end_time?: string | null
          feeling?: string
          id?: string
          start_time?: string
          target_hours?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          actual_hours?: number | null
          completed?: boolean
          created_at?: string
          end_time?: string | null
          feeling?: string
          id?: string
          start_time?: string
          target_hours?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      finance_categories: {
        Row: {
          color: string
          created_at: string
          icon: string
          id: string
          name: string
          parent_id: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          icon?: string
          id?: string
          name: string
          parent_id?: string | null
          type: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          icon?: string
          id?: string
          name?: string
          parent_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "finance_categories"
            referencedColumns: ["id"]
          },
        ]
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
        ComputedFields: never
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
        Relationships: [
          {
            foreignKeyName: "flashcards_deck_id_fkey"
            columns: ["deck_id"]
            isOneToOne: false
            referencedRelation: "decks"
            referencedColumns: ["id"]
          },
        ]
      }
      follows: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
          id: string
        }
        ComputedFields: never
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
        Relationships: []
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
        ComputedFields: never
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
        Relationships: []
      }
      global_exercises: {
        Row: {
          created_at: string
          description: string | null
          difficulty: string | null
          equipment: string | null
          id: string
          instructions: string | null
          is_active: boolean
          muscle_group: string
          name: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          difficulty?: string | null
          equipment?: string | null
          id?: string
          instructions?: string | null
          is_active?: boolean
          muscle_group: string
          name: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          difficulty?: string | null
          equipment?: string | null
          id?: string
          instructions?: string | null
          is_active?: boolean
          muscle_group?: string
          name?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      global_foods: {
        Row: {
          allergens: string | null
          base_unit: string
          calories: number
          carbs_g: number
          category: string | null
          created_at: string
          fat_g: number
          fibers_g: number
          id: string
          is_active: boolean
          name: string
          protein_g: number
          sodium_mg: number
          source_table: string
          tags: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allergens?: string | null
          base_unit?: string
          calories?: number
          carbs_g?: number
          category?: string | null
          created_at?: string
          fat_g?: number
          fibers_g?: number
          id?: string
          is_active?: boolean
          name: string
          protein_g?: number
          sodium_mg?: number
          source_table?: string
          tags?: string[]
          updated_at?: string
        }
        Update: {
          allergens?: string | null
          base_unit?: string
          calories?: number
          carbs_g?: number
          category?: string | null
          created_at?: string
          fat_g?: number
          fibers_g?: number
          id?: string
          is_active?: boolean
          name?: string
          protein_g?: number
          sodium_mg?: number
          source_table?: string
          tags?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      group_member_events: {
        Row: {
          actor_id: string | null
          created_at: string
          event: string
          group_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          event: string
          group_id: string
          id?: string
          user_id: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          event?: string
          group_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_member_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_member_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_member_events_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_member_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_member_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_member_tags: {
        Row: {
          color: string
          created_at: string
          created_by: string
          expires_at: string | null
          group_id: string
          id: string
          label: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          created_by: string
          expires_at?: string | null
          group_id: string
          id?: string
          label: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          created_by?: string
          expires_at?: string | null
          group_id?: string
          id?: string
          label?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_member_tags_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_member_tags_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_member_tags_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_member_tags_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_member_tags_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string
          joined_at: string
          role: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          joined_at?: string
          role?: string
          status?: string
          user_id: string
        }
        Update: {
          group_id?: string
          joined_at?: string
          role?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_poll_options: {
        Row: {
          created_at: string
          id: string
          option_text: string
          poll_id: string
          position: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          option_text: string
          poll_id: string
          position?: number
        }
        Update: {
          created_at?: string
          id?: string
          option_text?: string
          poll_id?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "group_poll_options_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "group_polls"
            referencedColumns: ["id"]
          },
        ]
      }
      group_poll_votes: {
        Row: {
          created_at: string
          option_id: string
          poll_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          option_id: string
          poll_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          option_id?: string
          poll_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_poll_votes_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "group_poll_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "group_polls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_poll_votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_poll_votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_polls: {
        Row: {
          closes_at: string | null
          created_at: string
          created_by: string
          group_id: string
          id: string
          is_deleted: boolean
          question: string
        }
        ComputedFields: never
        Insert: {
          closes_at?: string | null
          created_at?: string
          created_by: string
          group_id: string
          id?: string
          is_deleted?: boolean
          question: string
        }
        Update: {
          closes_at?: string | null
          created_at?: string
          created_by?: string
          group_id?: string
          id?: string
          is_deleted?: boolean
          question?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_polls_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_polls_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_polls_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_posts: {
        Row: {
          author_id: string
          content: string | null
          created_at: string
          group_id: string
          id: string
          image_url: string | null
          is_deleted: boolean
          kind: string
          pinned_at: string | null
          pinned_by: string | null
        }
        ComputedFields: never
        Insert: {
          author_id: string
          content?: string | null
          created_at?: string
          group_id: string
          id?: string
          image_url?: string | null
          is_deleted?: boolean
          kind?: string
          pinned_at?: string | null
          pinned_by?: string | null
        }
        Update: {
          author_id?: string
          content?: string | null
          created_at?: string
          group_id?: string
          id?: string
          image_url?: string | null
          is_deleted?: boolean
          kind?: string
          pinned_at?: string | null
          pinned_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "group_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_posts_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_posts_pinned_by_fkey"
            columns: ["pinned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_posts_pinned_by_fkey"
            columns: ["pinned_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          cover_url: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          is_closed: boolean
          is_deleted: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          cover_url?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          is_closed?: boolean
          is_deleted?: boolean
          name: string
        }
        Update: {
          cover_url?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          is_closed?: boolean
          is_deleted?: boolean
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "groups_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "groups_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          completions: string[]
          created_at: string
          created_by: string | null
          days_of_week: number[] | null
          escudos: number
          frequency: string
          frozen_dates: string[]
          icon: string
          id: string
          name: string | null
          reminder_time: string | null
          tag_id: string | null
          target_completions: number | null
          title: string | null
          user_id: string
          week_days: number[]
          weekly_goal: number
        }
        ComputedFields: never
        Insert: {
          completions?: string[]
          created_at?: string
          created_by?: string | null
          days_of_week?: number[] | null
          escudos?: number
          frequency?: string
          frozen_dates?: string[]
          icon?: string
          id?: string
          name?: string | null
          reminder_time?: string | null
          tag_id?: string | null
          target_completions?: number | null
          title?: string | null
          user_id: string
          week_days?: number[]
          weekly_goal?: number
        }
        Update: {
          completions?: string[]
          created_at?: string
          created_by?: string | null
          days_of_week?: number[] | null
          escudos?: number
          frequency?: string
          frozen_dates?: string[]
          icon?: string
          id?: string
          name?: string | null
          reminder_time?: string | null
          tag_id?: string | null
          target_completions?: number | null
          title?: string | null
          user_id?: string
          week_days?: number[]
          weekly_goal?: number
        }
        Relationships: []
      }
      investment_goals: {
        Row: {
          created_at: string
          current_amount: number
          deadline: string | null
          id: string
          initial_amount: number
          name: string
          target_amount: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_amount?: number
          deadline?: string | null
          id?: string
          initial_amount?: number
          name: string
          target_amount?: number
          user_id: string
        }
        Update: {
          created_at?: string
          current_amount?: number
          deadline?: string | null
          id?: string
          initial_amount?: number
          name?: string
          target_amount?: number
          user_id?: string
        }
        Relationships: []
      }
      investment_transactions: {
        Row: {
          amount: number
          created_at: string
          date: string
          goal_id: string | null
          id: string
          investment_id: string | null
          kind: string
          notes: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          date?: string
          goal_id?: string | null
          id?: string
          investment_id?: string | null
          kind: string
          notes?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          date?: string
          goal_id?: string | null
          id?: string
          investment_id?: string | null
          kind?: string
          notes?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "investment_transactions_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "investment_goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investment_transactions_investment_id_fkey"
            columns: ["investment_id"]
            isOneToOne: false
            referencedRelation: "investments"
            referencedColumns: ["id"]
          },
        ]
      }
      investments: {
        Row: {
          bank_account_id: string | null
          created_at: string
          current_amount: number
          date: string
          goal_id: string | null
          id: string
          initial_amount: number
          invested_amount: number
          name: string
          notes: string | null
          type: string
          user_id: string
          yield_frequency: string | null
          yield_rate: number | null
        }
        ComputedFields: never
        Insert: {
          bank_account_id?: string | null
          created_at?: string
          current_amount?: number
          date?: string
          goal_id?: string | null
          id?: string
          initial_amount?: number
          invested_amount?: number
          name: string
          notes?: string | null
          type?: string
          user_id: string
          yield_frequency?: string | null
          yield_rate?: number | null
        }
        Update: {
          bank_account_id?: string | null
          created_at?: string
          current_amount?: number
          date?: string
          goal_id?: string | null
          id?: string
          initial_amount?: number
          invested_amount?: number
          name?: string
          notes?: string | null
          type?: string
          user_id?: string
          yield_frequency?: string | null
          yield_rate?: number | null
        }
        Relationships: []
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
        ComputedFields: never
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
        Relationships: []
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
        ComputedFields: never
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
        Relationships: [
          {
            foreignKeyName: "jiu_techniques_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "jiu_categories"
            referencedColumns: ["id"]
          },
        ]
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
        ComputedFields: never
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
        Relationships: []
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
        ComputedFields: never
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
        Relationships: []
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
        ComputedFields: never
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
        Relationships: []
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
        ComputedFields: never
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
        Relationships: []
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
        ComputedFields: never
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
        Relationships: []
      }
      moderation_actions: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          details: NonNullable<Json>
          id: string
          target_group_id: string | null
          target_post_id: string | null
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_group_id?: string | null
          target_post_id?: string | null
          target_user_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_group_id?: string | null
          target_post_id?: string | null
          target_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "moderation_actions_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_actions_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_actions_target_user_id_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_actions_target_user_id_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      note_references: {
        Row: {
          created_at: string
          id: string
          source_note_id: string
          target_note_id: string
        }
        ComputedFields: never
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
        Relationships: [
          {
            foreignKeyName: "note_references_source_note_id_fkey"
            columns: ["source_note_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "note_references_target_note_id_fkey"
            columns: ["target_note_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      notebooks: {
        Row: {
          color: string | null
          created_at: string
          emoji: string | null
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          emoji?: string | null
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          emoji?: string | null
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notes: {
        Row: {
          content: string | null
          created_at: string
          emoji: string | null
          id: string
          notebook_id: string | null
          tag_ids: string[] | null
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          emoji?: string | null
          id?: string
          notebook_id?: string | null
          tag_ids?: string[] | null
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string
          emoji?: string | null
          id?: string
          notebook_id?: string | null
          tag_ids?: string[] | null
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_notebook_id_fkey"
            columns: ["notebook_id"]
            isOneToOne: false
            referencedRelation: "notebooks"
            referencedColumns: ["id"]
          },
        ]
      }
      nutrition_macro_goals: {
        Row: {
          calories: number
          carbs_g: number
          created_at: string
          fat_g: number
          fat_pct: number
          id: string
          protein_g: number
          protein_g_per_kg: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          calories?: number
          carbs_g?: number
          created_at?: string
          fat_g?: number
          fat_pct?: number
          id?: string
          protein_g?: number
          protein_g_per_kg?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          calories?: number
          carbs_g?: number
          created_at?: string
          fat_g?: number
          fat_pct?: number
          id?: string
          protein_g?: number
          protein_g_per_kg?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      nutrition_micro_goals: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      nutrition_recipes: {
        Row: {
          created_at: string
          created_by: string | null
          description: string
          id: string
          instructions: string
          name: string
          tags: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          instructions?: string
          name: string
          tags?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          instructions?: string
          name?: string
          tags?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      passwords: {
        Row: {
          category: string
          created_at: string
          id: string
          password: string
          title: string
          url: string | null
          user_id: string
          username: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          password?: string
          title: string
          url?: string | null
          user_id: string
          username?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          password?: string
          title?: string
          url?: string | null
          user_id?: string
          username?: string
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          color: string
          created_at: string
          id: string
          name: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          id?: string
          name: string
          type?: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          name?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      post_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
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
        Relationships: [
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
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
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          author_id: string | null
          content: string
          created_at: string
          id: string
          image_url: string | null
          is_deleted: boolean
          kind: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          content: string
          created_at?: string
          id?: string
          image_url?: string | null
          is_deleted?: boolean
          kind?: string
        }
        Update: {
          author_id?: string | null
          content?: string
          created_at?: string
          id?: string
          image_url?: string | null
          is_deleted?: boolean
          kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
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
        ComputedFields: never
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
        Relationships: [
          {
            foreignKeyName: "professional_appointments_patient_link_id_fkey"
            columns: ["patient_link_id"]
            isOneToOne: false
            referencedRelation: "professional_patients"
            referencedColumns: ["id"]
          },
        ]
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
        ComputedFields: never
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
        Relationships: []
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
        ComputedFields: never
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
        Relationships: [
          {
            foreignKeyName: "professional_notes_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "professional_appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professional_notes_patient_link_id_fkey"
            columns: ["patient_link_id"]
            isOneToOne: false
            referencedRelation: "professional_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      professional_patients: {
        Row: {
          created_at: string
          id: string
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
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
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
          id?: string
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
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          banner_url: string | null
          bio: string | null
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          is_admin: boolean
          is_banned: boolean
          is_private: boolean
          is_professional: boolean
          motivational_phrase: string | null
          name: string | null
          role: string
          status: string
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          banner_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id: string
          is_admin?: boolean
          is_banned?: boolean
          is_private?: boolean
          is_professional?: boolean
          motivational_phrase?: string | null
          name?: string | null
          role?: string
          status?: string
          updated_at?: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          banner_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          is_admin?: boolean
          is_banned?: boolean
          is_private?: boolean
          is_professional?: boolean
          motivational_phrase?: string | null
          name?: string | null
          role?: string
          status?: string
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      recipe_ingredients: {
        Row: {
          amount: string
          created_at: string
          food_id: string
          id: string
          recipe_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: string
          created_at?: string
          food_id: string
          id?: string
          recipe_id: string
          updated_at?: string
        }
        Update: {
          amount?: string
          created_at?: string
          food_id?: string
          id?: string
          recipe_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_ingredients_food_global_fkey"
            columns: ["food_id"]
            isOneToOne: false
            referencedRelation: "foods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_ingredients_food_id_fkey"
            columns: ["food_id"]
            isOneToOne: false
            referencedRelation: "custom_foods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_ingredients_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "nutrition_recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      review_logs: {
        Row: {
          created_at: string
          ease_factor: number | null
          feedback: string | null
          flashcard_id: string
          id: string
          interval_days: number | null
          quality: number
          reviewed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ease_factor?: number | null
          feedback?: string | null
          flashcard_id: string
          id?: string
          interval_days?: number | null
          quality?: number
          reviewed_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          ease_factor?: number | null
          feedback?: string | null
          flashcard_id?: string
          id?: string
          interval_days?: number | null
          quality?: number
          reviewed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_logs_flashcard_id_fkey"
            columns: ["flashcard_id"]
            isOneToOne: false
            referencedRelation: "flashcards"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          data: NonNullable<Json>
          id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          data?: NonNullable<Json>
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      task_settings: {
        Row: {
          created_at: string
          id: string
          settings: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          settings?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          settings?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          completed: boolean
          created_at: string
          created_by: string | null
          date: string | null
          days_of_week: number[] | null
          description: string | null
          due_date: string | null
          energy_level: number | null
          estimated_time: number | null
          frequency: string | null
          id: string
          notes: string | null
          priority: string | null
          recurrence: string | null
          scheduled_date: string | null
          subtasks: NonNullable<Json>
          tag_id: string | null
          tag_ids: string[] | null
          tags: string[] | null
          time: string | null
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          created_by?: string | null
          date?: string | null
          days_of_week?: number[] | null
          description?: string | null
          due_date?: string | null
          energy_level?: number | null
          estimated_time?: number | null
          frequency?: string | null
          id?: string
          notes?: string | null
          priority?: string | null
          recurrence?: string | null
          scheduled_date?: string | null
          subtasks?: NonNullable<Json>
          tag_id?: string | null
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
          created_by?: string | null
          date?: string | null
          days_of_week?: number[] | null
          description?: string | null
          due_date?: string | null
          energy_level?: number | null
          estimated_time?: number | null
          frequency?: string | null
          id?: string
          notes?: string | null
          priority?: string | null
          recurrence?: string | null
          scheduled_date?: string | null
          subtasks?: NonNullable<Json>
          tag_id?: string | null
          tag_ids?: string[] | null
          tags?: string[] | null
          time?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          account_id: string | null
          amount: number
          bank_account_id: string | null
          category: string | null
          created_at: string
          date: string
          description: string | null
          id: string
          installment_number: number | null
          installments: number | null
          is_fixed: boolean
          is_installment: boolean
          is_recurring: boolean
          notes: string | null
          parent_id: string | null
          payment_method: string | null
          payment_method_id: string | null
          recurrence_period: string | null
          status: string
          subcategory: string | null
          total_installments: number | null
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount: number
          bank_account_id?: string | null
          category?: string | null
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          installment_number?: number | null
          installments?: number | null
          is_fixed?: boolean
          is_installment?: boolean
          is_recurring?: boolean
          notes?: string | null
          parent_id?: string | null
          payment_method?: string | null
          payment_method_id?: string | null
          recurrence_period?: string | null
          status?: string
          subcategory?: string | null
          total_installments?: number | null
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string | null
          amount?: number
          bank_account_id?: string | null
          category?: string | null
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          installment_number?: number | null
          installments?: number | null
          is_fixed?: boolean
          is_installment?: boolean
          is_recurring?: boolean
          notes?: string | null
          parent_id?: string | null
          payment_method?: string | null
          payment_method_id?: string | null
          recurrence_period?: string | null
          status?: string
          subcategory?: string | null
          total_installments?: number | null
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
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
        ComputedFields: never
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
        Relationships: []
      }
      user_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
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
        ComputedFields: never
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
          user_id: string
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
        Relationships: []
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
        ComputedFields: never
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
        Relationships: [
          {
            foreignKeyName: "workout_exercises_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workout_sessions"
            referencedColumns: ["id"]
          },
        ]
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
        ComputedFields: never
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
        Relationships: []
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
        ComputedFields: never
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
        Relationships: [
          {
            foreignKeyName: "workout_sessions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "workout_plans"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_profiles: {
        Row: {
          avatar_url: string | null
          banner_url: string | null
          bio: string | null
          created_at: string | null
          display_name: string | null
          id: string | null
          is_banned: boolean | null
          is_private: boolean | null
          motivational_phrase: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          banner_url?: string | null
          bio?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string | null
          is_banned?: boolean | null
          is_private?: boolean | null
          motivational_phrase?: string | null
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          banner_url?: string | null
          bio?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string | null
          is_banned?: boolean | null
          is_private?: boolean | null
          motivational_phrase?: string | null
          username?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      check_offline_email: { Args: { p_email: string }; Returns: boolean }
      check_username_available: {
        Args: { current_user_id?: string; target_username: string }
        Returns: boolean
      }
      convert_offline_patient: {
        Args: { p_email: string; p_link_id: string }
        Returns: undefined
      }
      create_offline_patient: {
        Args: {
          p_birth_date?: string
          p_email?: string
          p_name: string
          p_phone?: string
          p_professional_id: string
        }
        Returns: string
      }
      delete_patient_from_pro: {
        Args: { p_link_id: string }
        Returns: undefined
      }
      fn_derive_display_name: {
        Args: { p_name: string; p_username: string }
        Returns: string
      }
      fn_generate_unique_username: {
        Args: { exclude_id: string; raw: string }
        Returns: string
      }
      fn_sanitize_username_base: { Args: { raw: string }; Returns: string }
      get_group_poll_results: {
        Args: { p_poll_id: string }
        Returns: {
          option_id: string
          vote_count: number
        }[]
      }
      is_master: { Args: Record<PropertyKey, never>; Returns: boolean }
      master_create_professional_link: {
        Args: { p_patient_id: string; p_professional_id: string }
        Returns: string
      }
      master_delete_group: {
        Args: { group_id: string; reason?: string }
        Returns: undefined
      }
      master_delete_group_post: {
        Args: { group_post_id: string; reason?: string }
        Returns: undefined
      }
      master_export_backup: {
        Args: { p_include_passwords?: boolean }
        Returns: Json
      }
      master_list_links_for_user: {
        Args: { p_user_id: string }
        Returns: {
          created_at: string
          id: string
          is_multidisciplinary: boolean
          other_email: string
          other_id: string
          other_name: string
          patient_id: string
          professional_id: string
          role: string
          status: string
          updated_at: string
        }[]
      }
      master_list_professional_links: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          granted_pages: string[]
          id: string
          is_multidisciplinary: boolean
          patient_email: string
          patient_id: string
          patient_name: string
          professional_id: string
          professional_name: string
          professional_profession: string
          professional_register: string
          requested_by: string
          responded_at: string
          status: string
        }[]
      }
      master_list_professional_profiles: {
        Args: Record<PropertyKey, never>
        Returns: {
          active_patients_count: number
          bio: string
          clinic_name: string
          created_at: string
          display_name: string
          done_appointments_count: number
          email: string
          is_professional: boolean
          notes_count: number
          phone: string
          profession: string
          register_code: string
          role: string
          scheduled_appointments_count: number
          specialty: string
          total_patients_count: number
          updated_at: string
          user_id: string
        }[]
      }
      master_manage_professional_link: {
        Args: { p_action: string; p_link_id: string }
        Returns: undefined
      }
      master_moderate_post: {
        Args: { delete_it: boolean; reason?: string; target_post_id: string }
        Returns: undefined
      }
      master_restore_backup: {
        Args: { p_mode?: string; p_payload: Json }
        Returns: Json
      }
      master_restore_group_post: {
        Args: { group_post_id: string; reason?: string }
        Returns: undefined
      }
      master_set_app_version: { Args: { p_version: string }; Returns: Json }
      master_set_backup_instructions: {
        Args: {
          p_dicionario_de_dados: Json
          p_instrucoes_de_restauracao?: Json
          p_logica_de_negocio: Json
          p_passos?: Json
          p_pre_requisitos?: Json
          p_prompt_pronto_para_ia: string
          p_visao_geral?: Json
        }
        Returns: Json
      }
      master_set_user_ban: {
        Args: { banned: boolean; reason?: string; target_id: string }
        Returns: undefined
      }
      pin_group_post: {
        Args: { p_group_id: string; p_post_id: string }
        Returns: undefined
      }
      restore_patient_link: { Args: { p_link_id: string }; Returns: undefined }
      set_offline_patient_email: {
        Args: { p_email: string; p_link_id: string }
        Returns: undefined
      }
      set_user_professional: {
        Args: { p_is_prof: boolean; p_target: string }
        Returns: undefined
      }
      unpin_group_post: {
        Args: { p_group_id: string; p_post_id: string }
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

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

