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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      animal_disposals: {
        Row: {
          animal_id: string
          created_at: string
          date: string
          id: string
          is_demo: boolean
          notes: string
          reason: string
        }
        Insert: {
          animal_id: string
          created_at?: string
          date: string
          id?: string
          is_demo?: boolean
          notes?: string
          reason: string
        }
        Update: {
          animal_id?: string
          created_at?: string
          date?: string
          id?: string
          is_demo?: boolean
          notes?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "animal_disposals_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
      animal_groups: {
        Row: {
          created_at: string
          description: string
          id: string
          is_demo: boolean
          name: string
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          is_demo?: boolean
          name: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_demo?: boolean
          name?: string
        }
        Relationships: []
      }
      animal_movements: {
        Row: {
          animal_id: string
          created_at: string
          date: string
          from_group_id: string | null
          id: string
          is_demo: boolean
          reason: string
          responsible: string
          to_group_id: string
        }
        Insert: {
          animal_id: string
          created_at?: string
          date: string
          from_group_id?: string | null
          id?: string
          is_demo?: boolean
          reason?: string
          responsible?: string
          to_group_id: string
        }
        Update: {
          animal_id?: string
          created_at?: string
          date?: string
          from_group_id?: string | null
          id?: string
          is_demo?: boolean
          reason?: string
          responsible?: string
          to_group_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "animal_movements_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "animal_movements_from_group_id_fkey"
            columns: ["from_group_id"]
            isOneToOne: false
            referencedRelation: "animal_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "animal_movements_to_group_id_fkey"
            columns: ["to_group_id"]
            isOneToOne: false
            referencedRelation: "animal_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      animals: {
        Row: {
          assigned_to: string | null
          birth_date: string | null
          breed: string
          created_at: string
          father_id: string | null
          group_id: string | null
          id: string
          inj: string | null
          inventory_number: string | null
          is_demo: boolean
          mother_id: string | null
          name: string
          notes: string
          sex: string
          status: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          birth_date?: string | null
          breed?: string
          created_at?: string
          father_id?: string | null
          group_id?: string | null
          id?: string
          inj?: string | null
          inventory_number?: string | null
          is_demo?: boolean
          mother_id?: string | null
          name?: string
          notes?: string
          sex?: string
          status?: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          birth_date?: string | null
          breed?: string
          created_at?: string
          father_id?: string | null
          group_id?: string | null
          id?: string
          inj?: string | null
          inventory_number?: string | null
          is_demo?: boolean
          mother_id?: string | null
          name?: string
          notes?: string
          sex?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "animals_father_id_fkey"
            columns: ["father_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "animals_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "animal_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "animals_mother_id_fkey"
            columns: ["mother_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          animal_id: string
          created_at: string
          details: Json
          id: string
          is_demo: boolean
        }
        Insert: {
          action: string
          actor_id?: string | null
          animal_id: string
          created_at?: string
          details?: Json
          id?: string
          is_demo?: boolean
        }
        Update: {
          action?: string
          actor_id?: string | null
          animal_id?: string
          created_at?: string
          details?: Json
          id?: string
          is_demo?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
      calvings: {
        Row: {
          animal_id: string
          calf_id: string | null
          calving_number: number
          created_at: string
          date: string
          id: string
          is_demo: boolean
          notes: string
        }
        Insert: {
          animal_id: string
          calf_id?: string | null
          calving_number: number
          created_at?: string
          date: string
          id?: string
          is_demo?: boolean
          notes?: string
        }
        Update: {
          animal_id?: string
          calf_id?: string | null
          calving_number?: number
          created_at?: string
          date?: string
          id?: string
          is_demo?: boolean
          notes?: string
        }
        Relationships: [
          {
            foreignKeyName: "calvings_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calvings_calf_id_fkey"
            columns: ["calf_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
      import_errors: {
        Row: {
          created_at: string
          id: string
          job_id: string
          message: string
          row_number: number
          source_row: Json
        }
        Insert: {
          created_at?: string
          id?: string
          job_id: string
          message: string
          row_number: number
          source_row: Json
        }
        Update: {
          created_at?: string
          id?: string
          job_id?: string
          message?: string
          row_number?: number
          source_row?: Json
        }
        Relationships: [
          {
            foreignKeyName: "import_errors_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "import_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      import_jobs: {
        Row: {
          created_at: string
          created_by: string
          error_count: number
          file_hash: string
          filename: string
          id: string
          imported_count: number
          source_rows: Json
        }
        Insert: {
          created_at?: string
          created_by?: string
          error_count?: number
          file_hash: string
          filename: string
          id?: string
          imported_count?: number
          source_rows: Json
        }
        Update: {
          created_at?: string
          created_by?: string
          error_count?: number
          file_hash?: string
          filename?: string
          id?: string
          imported_count?: number
          source_rows?: Json
        }
        Relationships: []
      }
      inseminations: {
        Row: {
          animal_id: string
          bull: string
          created_at: string
          date: string
          expected_calving: string | null
          id: string
          is_demo: boolean
          method: string
          notes: string
          result: string
        }
        Insert: {
          animal_id: string
          bull?: string
          created_at?: string
          date: string
          expected_calving?: string | null
          id?: string
          is_demo?: boolean
          method?: string
          notes?: string
          result?: string
        }
        Update: {
          animal_id?: string
          bull?: string
          created_at?: string
          date?: string
          expected_calving?: string | null
          id?: string
          is_demo?: boolean
          method?: string
          notes?: string
          result?: string
        }
        Relationships: [
          {
            foreignKeyName: "inseminations_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
      manager_bootstrap: {
        Row: {
          consumed_at: string | null
          email: string
        }
        Insert: {
          consumed_at?: string | null
          email: string
        }
        Update: {
          consumed_at?: string | null
          email?: string
        }
        Relationships: []
      }
      milk_records: {
        Row: {
          animal_id: string
          created_at: string
          date: string
          id: string
          is_demo: boolean
          liters: number
        }
        Insert: {
          animal_id: string
          created_at?: string
          date: string
          id?: string
          is_demo?: boolean
          liters: number
        }
        Update: {
          animal_id?: string
          created_at?: string
          date?: string
          id?: string
          is_demo?: boolean
          liters?: number
        }
        Relationships: [
          {
            foreignKeyName: "milk_records_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_reads: {
        Row: {
          event_id: string
          read_at: string
          user_id: string
        }
        Insert: {
          event_id: string
          read_at?: string
          user_id?: string
        }
        Update: {
          event_id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
        }
        Insert: {
          created_at?: string
          full_name?: string
          id: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          assigned_to: string | null
          created_at: string
          created_by: string | null
          due_date: string
          id: string
          is_demo: boolean
          priority: string
          status: string
          title: string
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string
          created_by?: string | null
          due_date: string
          id?: string
          is_demo?: boolean
          priority?: string
          status?: string
          title: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          created_by?: string | null
          due_date?: string
          id?: string
          is_demo?: boolean
          priority?: string
          status?: string
          title?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      veterinary_records: {
        Row: {
          animal_id: string
          created_at: string
          date: string
          description: string
          id: string
          is_demo: boolean
          medication: string
          next_date: string | null
          responsible: string
          result: string
          type: string
        }
        Insert: {
          animal_id: string
          created_at?: string
          date: string
          description: string
          id?: string
          is_demo?: boolean
          medication?: string
          next_date?: string | null
          responsible?: string
          result?: string
          type?: string
        }
        Update: {
          animal_id?: string
          created_at?: string
          date?: string
          description?: string
          id?: string
          is_demo?: boolean
          medication?: string
          next_date?: string | null
          responsible?: string
          result?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "veterinary_records_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: { r: Database["public"]["Enums"]["app_role"]; uid: string }
        Returns: boolean
      }
      import_animals: {
        Args: {
          p_filename: string
          p_hash: string
          p_rows: Json
          p_source: Json
        }
        Returns: string
      }
      set_staff_role: {
        Args: {
          new_role: Database["public"]["Enums"]["app_role"]
          target_user: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "manager" | "zootechnician" | "veterinarian" | "operator"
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
    Enums: {
      app_role: ["manager", "zootechnician", "veterinarian", "operator"],
    },
  },
} as const
