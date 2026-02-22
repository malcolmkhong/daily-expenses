import { useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { UserProfile, UpdateProfileInput } from '@/types/profile';

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('user_profiles')
        .select('*')
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }

      setProfile(data);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch profile';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (updates: UpdateProfileInput) => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: updateError } = await supabase
        .from('user_profiles')
        .update({
          ...(updates.fullName !== undefined && { full_name: updates.fullName }),
          ...(updates.phone !== undefined && { phone: updates.phone }),
          ...(updates.timezone !== undefined && { timezone: updates.timezone }),
          ...(updates.currency !== undefined && { currency: updates.currency }),
        })
        .select('*')
        .single();

      if (updateError) {
        throw updateError;
      }

      setProfile(data);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update profile';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const uploadAvatar = useCallback(async (file: File): Promise<string | null> => {
    try {
      setLoading(true);
      setError(null);

      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        throw new Error('Not authenticated');
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/avatar.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, {
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      await updateProfile({ fullName: null });
      await updateProfile({ fullName: profile?.full_name || null });

      await updateProfile({ fullName: null });
      await updateProfile({
        fullName: profile?.full_name ?? null,
        phone: profile?.phone ?? null,
        timezone: profile?.timezone ?? 'UTC',
        currency: profile?.currency ?? 'USD',
      });

      const { data: updatedProfile } = await supabase
        .from('user_profiles')
        .update({ avatar_url: publicUrl })
        .eq('user_id', user.id)
        .select('*')
        .single();

      setProfile(updatedProfile);

      return publicUrl;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload avatar';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [profile]);

  const deleteAvatar = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        throw new Error('Not authenticated');
      }

      await supabase.storage
        .from('avatars')
        .remove([`${user.id}/avatar`]);

      const { data: updatedProfile } = await supabase
        .from('user_profiles')
        .update({ avatar_url: null })
        .eq('user_id', user.id)
        .select('*')
        .single();

      setProfile(updatedProfile);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete avatar';
      setError(message);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    profile,
    loading,
    error,
    fetchProfile,
    updateProfile,
    uploadAvatar,
    deleteAvatar,
  };
}
