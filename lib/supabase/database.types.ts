// Hand-authored to mirror supabase/migrations/* until the DB is running.
// Regenerate the real thing with:  npm run db:types
// (supabase gen types typescript --local > lib/supabase/database.types.ts)

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Timestamp = string;

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: Database["public"]["Enums"]["user_role"];
          stage_name: string | null;
          full_name: string | null;
          phone: string | null;
          genres: string[];
          city: string | null;
          bio: string | null;
          avatar_url: string | null;
          socials: Json;
          invite_code: string;
          referred_by: string | null;
          assigned_engineer_id: string | null;
          profile_completed: boolean;
          terms_version: string | null;
          terms_accepted_at: Timestamp | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id: string;
          role?: Database["public"]["Enums"]["user_role"];
          stage_name?: string | null;
          full_name?: string | null;
          phone?: string | null;
          genres?: string[];
          city?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          socials?: Json;
          invite_code: string;
          referred_by?: string | null;
          assigned_engineer_id?: string | null;
          profile_completed?: boolean;
          terms_version?: string | null;
          terms_accepted_at?: Timestamp | null;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      settings: {
        Row: {
          id: boolean;
          base_hourly_rate: number;
          mix_master_price: number;
          terms_current_version: string;
          terms_file_path: string | null;
          cancellation_hours: number;
          slot_hold_minutes: number;
          updated_at: Timestamp;
        };
        Insert: Partial<Database["public"]["Tables"]["settings"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["settings"]["Row"]>;
        Relationships: [];
      };
      engineers: {
        Row: {
          id: string;
          profile_id: string;
          slug: string;
          title: string;
          specialties: string[];
          bio: string | null;
          gear: string[];
          hero_image: string | null;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          profile_id: string;
          slug: string;
          title: string;
          specialties?: string[];
          bio?: string | null;
          gear?: string[];
          hero_image?: string | null;
          is_active?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["engineers"]["Insert"]>;
        Relationships: [];
      };
      discount_tiers: {
        Row: { id: string; min_invites: number; discount_pct: number; is_active: boolean };
        Insert: { id?: string; min_invites: number; discount_pct: number; is_active?: boolean };
        Update: Partial<Database["public"]["Tables"]["discount_tiers"]["Insert"]>;
        Relationships: [];
      };
      referrals: {
        Row: {
          id: string;
          inviter_id: string;
          invitee_id: string;
          method: "code" | "email";
          created_at: Timestamp;
        };
        Insert: { id?: string; inviter_id: string; invitee_id: string; method: "code" | "email" };
        Update: Partial<Database["public"]["Tables"]["referrals"]["Insert"]>;
        Relationships: [];
      };
      services: {
        Row: {
          id: string;
          slug: string;
          name: string;
          engineer_id: string;
          pricing_type: Database["public"]["Enums"]["pricing_type"];
          price_pesewas: number;
          includes_free_beat: boolean;
          is_active: boolean;
          sort_order: number;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          engineer_id: string;
          pricing_type: Database["public"]["Enums"]["pricing_type"];
          price_pesewas?: number;
          includes_free_beat?: boolean;
          is_active?: boolean;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["services"]["Insert"]>;
        Relationships: [];
      };
      bundles: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          price_pesewas: number;
          hours_included: number;
          validity_days: number;
          perks: string[];
          is_active: boolean;
          sort_order: number;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          price_pesewas: number;
          hours_included: number;
          validity_days?: number;
          perks?: string[];
          is_active?: boolean;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["bundles"]["Insert"]>;
        Relationships: [];
      };
      bundle_purchases: {
        Row: {
          id: string;
          user_id: string;
          bundle_id: string;
          hours_total: number;
          hours_remaining: number;
          expires_at: Timestamp;
          status: Database["public"]["Enums"]["bundle_purchase_status"];
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          user_id: string;
          bundle_id: string;
          hours_total: number;
          hours_remaining: number;
          expires_at: Timestamp;
          status?: Database["public"]["Enums"]["bundle_purchase_status"];
        };
        Update: Partial<Database["public"]["Tables"]["bundle_purchases"]["Insert"]>;
        Relationships: [];
      };
      credits: {
        Row: {
          id: string;
          user_id: string;
          type: Database["public"]["Enums"]["credit_type"];
          amount: number;
          source_id: string | null;
          booking_id: string | null;
          note: string | null;
          created_at: Timestamp;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: Database["public"]["Enums"]["credit_type"];
          amount: number;
          source_id?: string | null;
          booking_id?: string | null;
          note?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["credits"]["Insert"]>;
        Relationships: [];
      };
      invite_emails: {
        Row: { id: string; inviter_id: string; email: string; sent_at: Timestamp };
        Insert: { id?: string; inviter_id: string; email: string };
        Update: Partial<Database["public"]["Tables"]["invite_emails"]["Insert"]>;
        Relationships: [];
      };
      availability_rules: {
        Row: {
          id: string;
          engineer_id: string;
          weekday: number;
          start_time: string;
          end_time: string;
          created_at: Timestamp;
        };
        Insert: {
          id?: string;
          engineer_id: string;
          weekday: number;
          start_time: string;
          end_time: string;
        };
        Update: Partial<Database["public"]["Tables"]["availability_rules"]["Insert"]>;
        Relationships: [];
      };
      blackout_dates: {
        Row: {
          id: string;
          engineer_id: string | null;
          date: string;
          reason: string | null;
          created_at: Timestamp;
        };
        Insert: { id?: string; engineer_id?: string | null; date: string; reason?: string | null };
        Update: Partial<Database["public"]["Tables"]["blackout_dates"]["Insert"]>;
        Relationships: [];
      };
      bookings: {
        Row: {
          id: string;
          artist_id: string;
          engineer_id: string;
          service_id: string;
          song_title: string;
          start_at: Timestamp;
          end_at: Timestamp;
          hours: number;
          status: Database["public"]["Enums"]["booking_status"];
          hourly_rate: number;
          subtotal: number;
          discount_pct: number;
          discount_amount: number;
          bundle_hours_used: number;
          total: number;
          expires_at: Timestamp | null;
          notes: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          artist_id: string;
          engineer_id: string;
          service_id: string;
          song_title: string;
          start_at: Timestamp;
          end_at: Timestamp;
          hours: number;
          status?: Database["public"]["Enums"]["booking_status"];
          hourly_rate?: number;
          subtotal?: number;
          discount_pct?: number;
          discount_amount?: number;
          bundle_hours_used?: number;
          total?: number;
          expires_at?: Timestamp | null;
          notes?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["bookings"]["Insert"]>;
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          user_id: string;
          booking_id: string | null;
          bundle_purchase_id: string | null;
          provider: Database["public"]["Enums"]["payment_provider"];
          reference: string;
          amount: number;
          status: Database["public"]["Enums"]["payment_status"];
          raw: Json;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          user_id: string;
          booking_id?: string | null;
          bundle_purchase_id?: string | null;
          provider: Database["public"]["Enums"]["payment_provider"];
          reference: string;
          amount: number;
          status?: Database["public"]["Enums"]["payment_status"];
          raw?: Json;
        };
        Update: Partial<Database["public"]["Tables"]["payments"]["Insert"]>;
        Relationships: [];
      };
      split_sheets: {
        Row: {
          id: string;
          booking_id: string;
          song_title: string;
          status: Database["public"]["Enums"]["split_sheet_status"];
          pdf_path: string | null;
          locked_at: Timestamp | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          booking_id: string;
          song_title: string;
          status?: Database["public"]["Enums"]["split_sheet_status"];
          pdf_path?: string | null;
          locked_at?: Timestamp | null;
        };
        Update: Partial<Database["public"]["Tables"]["split_sheets"]["Insert"]>;
        Relationships: [];
      };
      split_sheet_parties: {
        Row: {
          id: string;
          sheet_id: string;
          profile_id: string | null;
          name: string;
          role: string;
          percentage: number;
          accepted_at: Timestamp | null;
          signature_name: string | null;
          change_comment: string | null;
          created_at: Timestamp;
        };
        Insert: {
          id?: string;
          sheet_id: string;
          profile_id?: string | null;
          name: string;
          role: string;
          percentage: number;
          accepted_at?: Timestamp | null;
          signature_name?: string | null;
          change_comment?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["split_sheet_parties"]["Insert"]>;
        Relationships: [];
      };
      portfolio_items: {
        Row: {
          id: string;
          engineer_id: string;
          title: string;
          artist_name: string | null;
          type: Database["public"]["Enums"]["portfolio_item_type"];
          embed_url: string | null;
          audio_path: string | null;
          cover_path: string | null;
          year: number | null;
          sort_order: number;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          engineer_id: string;
          title: string;
          artist_name?: string | null;
          type: Database["public"]["Enums"]["portfolio_item_type"];
          embed_url?: string | null;
          audio_path?: string | null;
          cover_path?: string | null;
          year?: number | null;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["portfolio_items"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: {
      public_engineers: {
        Row: {
          id: string;
          slug: string;
          title: string;
          specialties: string[];
          bio: string | null;
          gear: string[];
          hero_image: string | null;
          is_active: boolean;
          profile_id: string;
          stage_name: string | null;
          avatar_url: string | null;
          city: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      get_referral_count: { Args: { p_user_id: string }; Returns: number };
      get_referral_discount: { Args: { p_user_id: string }; Returns: number };
      get_available_hours: { Args: { p_user_id: string }; Returns: number };
      expire_stale_bookings: { Args: Record<string, never>; Returns: number };
      confirm_payment: { Args: { p_reference: string; p_raw?: Json }; Returns: undefined };
      fail_payment: { Args: { p_reference: string; p_raw?: Json }; Returns: undefined };
      quote_booking: {
        Args: {
          p_artist_id: string;
          p_service_id: string;
          p_hours: number;
          p_use_bundle?: boolean;
        };
        Returns: {
          pricing_type: Database["public"]["Enums"]["pricing_type"];
          includes_free_beat: boolean;
          hourly_rate: number;
          hours: number;
          bundle_hours_used: number;
          chargeable_hours: number;
          subtotal: number;
          discount_pct: number;
          discount_amount: number;
          total: number;
        }[];
      };
    };
    Enums: {
      user_role: "artist" | "engineer" | "admin";
      pricing_type: "hourly" | "per_song";
      bundle_purchase_status: "active" | "expired" | "used_up" | "cancelled";
      credit_type: "bundle_hours" | "adjustment";
      booking_status:
        | "pending_payment"
        | "confirmed"
        | "in_progress"
        | "completed"
        | "cancelled"
        | "no_show";
      payment_provider: "demo" | "paystack";
      payment_status: "pending" | "success" | "failed" | "abandoned";
      split_sheet_status: "draft" | "proposed" | "changes_requested" | "agreed";
      portfolio_item_type: "youtube" | "soundcloud" | "audiomack" | "audio";
    };
    CompositeTypes: Record<string, never>;
  };
};

// Convenience aliases
export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type Enums<T extends keyof Database["public"]["Enums"]> =
  Database["public"]["Enums"][T];
