export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      admins: {
        Row: {
          auth_user_id: string
          created_at: string
          id: string
          name: string
        }
        Insert: {
          auth_user_id: string
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          auth_user_id?: string
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          body: string
          created_at: string
          created_by: string | null
          id: string
          title: string
          tournament_id: string
          visibility: Database["public"]["Enums"]["announcement_visibility"]
        }
        Insert: {
          body: string
          created_at?: string
          created_by?: string | null
          id?: string
          title: string
          tournament_id: string
          visibility?: Database["public"]["Enums"]["announcement_visibility"]
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          title?: string
          tournament_id?: string
          visibility?: Database["public"]["Enums"]["announcement_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "announcements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "admins"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          admin_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          new_value: Json | null
          old_value: Json | null
        }
        Insert: {
          action: string
          admin_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
        }
        Update: {
          action?: string
          admin_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "admins"
            referencedColumns: ["id"]
          },
        ]
      }
      brackets: {
        Row: {
          created_at: string
          id: string
          round_name: string
          round_number: number
          tournament_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          round_name: string
          round_number: number
          tournament_id: string
        }
        Update: {
          created_at?: string
          id?: string
          round_name?: string
          round_number?: number
          tournament_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "brackets_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          bracket_id: string
          bracket_slot: number
          created_at: string
          id: string
          is_bye: boolean
          live_score1: number | null
          live_score2: number | null
          next_match_id: string | null
          next_match_slot: number | null
          notes: string | null
          player1_id: string | null
          player2_id: string | null
          resolution: Database["public"]["Enums"]["match_resolution"]
          round_number: number
          scheduled_at: string | null
          score1: number | null
          score2: number | null
          status: Database["public"]["Enums"]["match_status"]
          tournament_id: string
          updated_at: string
          winner_id: string | null
        }
        Insert: {
          bracket_id: string
          bracket_slot: number
          created_at?: string
          id?: string
          is_bye?: boolean
          live_score1?: number | null
          live_score2?: number | null
          next_match_id?: string | null
          next_match_slot?: number | null
          notes?: string | null
          player1_id?: string | null
          player2_id?: string | null
          resolution?: Database["public"]["Enums"]["match_resolution"]
          round_number: number
          scheduled_at?: string | null
          score1?: number | null
          score2?: number | null
          status?: Database["public"]["Enums"]["match_status"]
          tournament_id: string
          updated_at?: string
          winner_id?: string | null
        }
        Update: {
          bracket_id?: string
          bracket_slot?: number
          created_at?: string
          id?: string
          is_bye?: boolean
          live_score1?: number | null
          live_score2?: number | null
          next_match_id?: string | null
          next_match_slot?: number | null
          notes?: string | null
          player1_id?: string | null
          player2_id?: string | null
          resolution?: Database["public"]["Enums"]["match_resolution"]
          round_number?: number
          scheduled_at?: string | null
          score1?: number | null
          score2?: number | null
          status?: Database["public"]["Enums"]["match_status"]
          tournament_id?: string
          updated_at?: string
          winner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_bracket_id_fkey"
            columns: ["bracket_id"]
            isOneToOne: false
            referencedRelation: "brackets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_next_match_id_fkey"
            columns: ["next_match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_player1_id_fkey"
            columns: ["player1_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_player2_id_fkey"
            columns: ["player2_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_winner_id_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      player_statistics: {
        Row: {
          goals_against: number
          goals_for: number
          losses: number
          matches_played: number
          player_id: string
          updated_at: string
          wins: number
        }
        Insert: {
          goals_against?: number
          goals_for?: number
          losses?: number
          matches_played?: number
          player_id: string
          updated_at?: string
          wins?: number
        }
        Update: {
          goals_against?: number
          goals_for?: number
          losses?: number
          matches_played?: number
          player_id?: string
          updated_at?: string
          wins?: number
        }
        Relationships: [
          {
            foreignKeyName: "player_statistics_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: true
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      players: {
        Row: {
          auth_user_id: string | null
          created_at: string
          current_round: number
          display_name: string
          efootball_id: string
          eliminated_at: string | null
          id: string
          must_change_password: boolean
          player_code: string
          registration_id: string
          seed: number | null
          status: string
          tournament_id: string
        }
        Insert: {
          auth_user_id?: string | null
          created_at?: string
          current_round?: number
          display_name: string
          efootball_id: string
          eliminated_at?: string | null
          id?: string
          must_change_password?: boolean
          player_code: string
          registration_id: string
          seed?: number | null
          status?: string
          tournament_id: string
        }
        Update: {
          auth_user_id?: string | null
          created_at?: string
          current_round?: number
          display_name?: string
          efootball_id?: string
          eliminated_at?: string | null
          id?: string
          must_change_password?: boolean
          player_code?: string
          registration_id?: string
          seed?: number | null
          status?: string
          tournament_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "players_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "players_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      registrations: {
        Row: {
          additional_info: string | null
          auth_user_id: string | null
          contact_pref: string | null
          created_at: string
          efootball_id: string
          email: string | null
          full_name: string
          id: string
          phone: string | null
          player_code: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["registration_status"]
          tournament_id: string
        }
        Insert: {
          additional_info?: string | null
          auth_user_id?: string | null
          contact_pref?: string | null
          created_at?: string
          efootball_id: string
          email?: string | null
          full_name: string
          id?: string
          phone?: string | null
          player_code?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["registration_status"]
          tournament_id: string
        }
        Update: {
          additional_info?: string | null
          auth_user_id?: string | null
          contact_pref?: string | null
          created_at?: string
          efootball_id?: string
          email?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          player_code?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["registration_status"]
          tournament_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "registrations_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "admins"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournaments: {
        Row: {
          bracket_generated: boolean
          champion_player_id: string | null
          contact_info: Json
          created_at: string
          id: string
          logo_url: string | null
          max_players: number
          name: string
          organizer_name: string
          organizer_short: string
          reg_end: string | null
          reg_start: string | null
          rules: Json
          slug: string
          status: Database["public"]["Enums"]["tournament_status"]
          subtitle: string
          tournament_start: string | null
          updated_at: string
        }
        Insert: {
          bracket_generated?: boolean
          champion_player_id?: string | null
          contact_info?: Json
          created_at?: string
          id?: string
          logo_url?: string | null
          max_players?: number
          name?: string
          organizer_name?: string
          organizer_short?: string
          reg_end?: string | null
          reg_start?: string | null
          rules?: Json
          slug: string
          status?: Database["public"]["Enums"]["tournament_status"]
          subtitle?: string
          tournament_start?: string | null
          updated_at?: string
        }
        Update: {
          bracket_generated?: boolean
          champion_player_id?: string | null
          contact_info?: Json
          created_at?: string
          id?: string
          logo_url?: string | null
          max_players?: number
          name?: string
          organizer_name?: string
          organizer_short?: string
          reg_end?: string | null
          reg_start?: string | null
          rules?: Json
          slug?: string
          status?: Database["public"]["Enums"]["tournament_status"]
          subtitle?: string
          tournament_start?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_champion_player"
            columns: ["champion_player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_player_id: { Args: never; Returns: string }
      is_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      announcement_visibility: "public" | "players"
      app_role: "admin" | "player"
      match_resolution: "regular" | "extra_time" | "penalties"
      match_status:
        | "upcoming"
        | "live"
        | "completed"
        | "cancelled"
        | "postponed"
      registration_status: "pending" | "approved" | "rejected" | "suspended"
      tournament_status:
        | "draft"
        | "reg_open"
        | "reg_closed"
        | "live"
        | "paused"
        | "completed"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">
type DefaultSchema = DatabaseWithoutInternals["public"]

export type Tables<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Update"]
export type Enums<T extends keyof DefaultSchema["Enums"]> =
  DefaultSchema["Enums"][T]
