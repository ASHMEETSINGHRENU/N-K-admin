import { supabase } from '../lib/supabase';
import {
  mapAuditLog,
  mapBroker,
  mapClient,
  mapCommission,
  mapCommunity,
  mapDeveloper,
  mapInsight,
  mapLead,
  mapProperty,
  mapUser,
  mapWebsiteContent,
} from './supabaseMappers';

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const adminApi = {
  login: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user || !data.session) {
      throw new Error(error?.message || 'Invalid credentials');
    }

    const { data: userRow, error: userErr } = await supabase
      .from('users')
      .select('*')
      .or(`auth_user_id.eq.${data.user.id},id.eq.${data.user.id}`)
      .maybeSingle();

    if (userErr || !userRow) {
      await supabase.auth.signOut();
      throw new Error('Administrator profile not found.');
    }

    if (userRow.role !== 'ADMIN') {
      await supabase.auth.signOut();
      throw new Error('Access denied. Administrator clearance required.');
    }

    await supabase
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', userRow.id);

    return {
      success: true,
      user: mapUser(userRow),
      token: data.session.access_token,
    };
  },

  getMe: async () => {
    const { data: authData, error } = await supabase.auth.getUser();
    if (error || !authData.user) {
      throw new Error('Not authenticated');
    }

    const { data: userRow, error: userErr } = await supabase
      .from('users')
      .select('*')
      .or(`auth_user_id.eq.${authData.user.id},id.eq.${authData.user.id}`)
      .maybeSingle();

    if (userErr || !userRow) {
      throw new Error('Administrator profile not found');
    }

    return { success: true, user: mapUser(userRow) };
  },

  getAnalytics: async () => {
    const { data, error } = await supabase.rpc('get_admin_analytics');
    if (error) throw new Error(error.message);
    return data;
  },

  getProperties: async (params: Record<string, any> = {}) => {
    let query = supabase
      .from('properties')
      .select('*, assigned_broker:brokers(*, user:users(*))', { count: 'exact' })
      .order('created_at', { ascending: false });

    if (params.status) {
      query = query.eq('status', params.status);
    }

    const { data, error, count } = await query;
    if (error) throw new Error(error.message);

    return {
      success: true,
      properties: (data || []).map(mapProperty),
      pagination: { total: count || 0 },
    };
  },

  updatePropertyStatus: async (id: string, status: string, isFeatured?: boolean) => {
    const updates: Record<string, any> = { status };
    if (typeof isFeatured === 'boolean') {
      updates.is_featured = isFeatured;
    }

    const { data, error } = await supabase
      .from('properties')
      .update(updates)
      .eq('id', id)
      .select('*, assigned_broker:brokers(*, user:users(*))')
      .single();

    if (error) throw new Error(error.message);
    return { success: true, property: mapProperty(data) };
  },

  deleteProperty: async (id: string) => {
    const { error } = await supabase.from('properties').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return { success: true, message: 'Property deleted.' };
  },

  getBrokers: async () => {
    const { data, error } = await supabase
      .from('brokers')
      .select('*, user:users(*)')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return { success: true, brokers: (data || []).map(mapBroker) };
  },

  createBroker: async (payload: any) => {
    const { data, error } = await supabase.functions.invoke('create-broker', {
      body: payload,
    });
    if (error) throw new Error(error.message);
    if (!data?.success) throw new Error(data?.message || 'Failed to create broker');
    return { success: true, broker: mapBroker(data.broker) };
  },

  updateBroker: async (id: string, payload: any) => {
    const updates: Record<string, any> = {};
    if (payload.reraNumber !== undefined) updates.rera_number = payload.reraNumber;
    if (payload.brn !== undefined) updates.brn = payload.brn;
    if (payload.agencyName !== undefined) updates.agency_name = payload.agencyName;
    if (payload.title !== undefined) updates.title = payload.title;
    if (payload.bio !== undefined) updates.bio = payload.bio;
    if (payload.commissionSplitPct !== undefined) updates.commission_split_pct = payload.commissionSplitPct;
    if (payload.isVerified !== undefined) updates.is_verified = payload.isVerified;
    if (payload.isActive !== undefined) updates.is_active = payload.isActive;
    if (payload.whatsappNumber !== undefined) updates.whatsapp_number = payload.whatsappNumber;

    const { data, error } = await supabase
      .from('brokers')
      .update(updates)
      .eq('id', id)
      .select('*, user:users(*)')
      .single();

    if (error) throw new Error(error.message);
    return { success: true, broker: mapBroker(data) };
  },

  getLeads: async (params: Record<string, any> = {}) => {
    let query = supabase
      .from('leads')
      .select('*, property:properties(*), broker:brokers(*, user:users(*))')
      .order('created_at', { ascending: false });

    if (params.status) {
      query = query.eq('status', params.status);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return { success: true, leads: (data || []).map(mapLead) };
  },

  assignLead: async (leadId: string, brokerId: string) => {
    const { data, error } = await supabase.rpc('assign_lead_to_broker', {
      p_lead_id: leadId,
      p_broker_id: brokerId,
    });
    if (error) throw new Error(error.message);
    return { success: true, lead: mapLead(data) };
  },

  updateLeadStatus: async (leadId: string, status: string) => {
    const { data, error } = await supabase.rpc('transition_lead_status', {
      p_lead_id: leadId,
      p_status: status,
    });
    if (error) throw new Error(error.message);
    return { success: true, lead: mapLead(data) };
  },

  getClients: async () => {
    const { data, error } = await supabase
      .from('clients')
      .select('*, assigned_broker:brokers(*, user:users(*))')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return { success: true, clients: (data || []).map(mapClient) };
  },

  getCommissions: async () => {
    const { data, error } = await supabase
      .from('commissions')
      .select('*, property:properties(*), broker:brokers(*, user:users(*))')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    const commissions = (data || []).map(mapCommission);
    const metrics = {
      totalVolumeAED: commissions.reduce((sum, c) => sum + (c.salePriceAED || 0), 0),
      totalGrossCommissionAED: commissions.reduce((sum, c) => sum + (c.grossCommissionAED || 0), 0),
      totalBrokerPayoutsAED: commissions.reduce((sum, c) => sum + (c.netBrokerCommissionAED || 0), 0),
      totalCompanyRetentionAED: commissions.reduce((sum, c) => sum + (c.companyCommissionAED || 0), 0),
    };
    return { success: true, commissions, metrics };
  },

  updateCommissionStatus: async (id: string, status: string) => {
    const updates: Record<string, any> = { status };
    if (status === 'PAID') {
      updates.paid_date = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('commissions')
      .update(updates)
      .eq('id', id)
      .select('*, property:properties(*), broker:brokers(*, user:users(*))')
      .single();

    if (error) throw new Error(error.message);
    return { success: true, commission: mapCommission(data) };
  },

  getWebsiteContent: async () => {
    const { data, error } = await supabase
      .from('website_content')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return { success: true, content: mapWebsiteContent(data) };
  },

  updateWebsiteContent: async (content: any) => {
    const payload = {
      hero: content.hero,
      featured_section_title: content.featuredSectionTitle,
      featured_section_subtitle: content.featuredSectionSubtitle,
      consultation_banner: content.consultationBanner,
      announcement_banner: content.announcementBanner,
      contact_info: content.contactInfo,
      social_links: content.socialLinks,
    };

    const existingId = content.id || content._id;
    let res;
    if (existingId) {
      res = await supabase
        .from('website_content')
        .update(payload)
        .eq('id', existingId)
        .select('*')
        .single();
    } else {
      res = await supabase
        .from('website_content')
        .insert(payload)
        .select('*')
        .single();
    }

    if (res.error) throw new Error(res.error.message);
    return { success: true, content: mapWebsiteContent(res.data) };
  },

  getCommunities: async () => {
    const { data, error } = await supabase
      .from('communities')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    const communities = (data || []).map((row) => {
      const mapped = mapCommunity(row);
      return {
        ...mapped,
        image: mapped.coverImage,
        lifestyle: mapped.lifestyleTags,
        averagePriceSqFtAED: mapped.avgPricePerSqFtAED,
      };
    });
    return { success: true, communities };
  },

  createCommunity: async (payload: any) => {
    const dbPayload = {
      name: payload.name,
      slug: payload.slug || toSlug(payload.name),
      description: payload.description || '',
      cover_image: payload.image || payload.coverImage || '',
      lifestyle_tags: Array.isArray(payload.lifestyle)
        ? payload.lifestyle
        : payload.lifestyleTags || [],
      avg_price_per_sqft_aed: Number(
        payload.averagePriceSqFtAED ?? payload.avgPricePerSqFtAED ?? 0
      ),
      is_featured: Boolean(payload.isFeatured),
    };

    const { data, error } = await supabase
      .from('communities')
      .insert(dbPayload)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return { success: true, community: mapCommunity(data) };
  },

  updateCommunity: async (id: string, payload: any) => {
    const dbPayload: Record<string, any> = {};
    if (payload.name !== undefined) dbPayload.name = payload.name;
    if (payload.slug !== undefined) dbPayload.slug = payload.slug;
    if (payload.description !== undefined) dbPayload.description = payload.description;
    if (payload.image !== undefined || payload.coverImage !== undefined) {
      dbPayload.cover_image = payload.image ?? payload.coverImage;
    }
    if (payload.lifestyle !== undefined || payload.lifestyleTags !== undefined) {
      dbPayload.lifestyle_tags = payload.lifestyle ?? payload.lifestyleTags;
    }
    if (payload.averagePriceSqFtAED !== undefined || payload.avgPricePerSqFtAED !== undefined) {
      dbPayload.avg_price_per_sqft_aed = Number(
        payload.averagePriceSqFtAED ?? payload.avgPricePerSqFtAED
      );
    }
    if (payload.isFeatured !== undefined) dbPayload.is_featured = Boolean(payload.isFeatured);

    const { data, error } = await supabase
      .from('communities')
      .update(dbPayload)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return { success: true, community: mapCommunity(data) };
  },

  deleteCommunity: async (id: string) => {
    const { error } = await supabase.from('communities').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return { success: true, message: 'Community deleted.' };
  },

  getDevelopers: async () => {
    const { data, error } = await supabase
      .from('developers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    const developers = (data || []).map((row) => {
      const mapped = mapDeveloper(row);
      return {
        ...mapped,
        isLuxuryTier: mapped.isVerified,
      };
    });
    return { success: true, developers };
  },

  createDeveloper: async (payload: any) => {
    const dbPayload = {
      name: payload.name,
      slug: payload.slug || toSlug(payload.name),
      description: payload.description || '',
      logo: payload.logo || '',
      cover_image: payload.coverImage || '',
      established_year: payload.establishedYear ? Number(payload.establishedYear) : null,
      is_verified: payload.isVerified ?? payload.isLuxuryTier ?? true,
    };

    const { data, error } = await supabase
      .from('developers')
      .insert(dbPayload)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return { success: true, developer: mapDeveloper(data) };
  },

  updateDeveloper: async (id: string, payload: any) => {
    const dbPayload: Record<string, any> = {};
    if (payload.name !== undefined) dbPayload.name = payload.name;
    if (payload.slug !== undefined) dbPayload.slug = payload.slug;
    if (payload.description !== undefined) dbPayload.description = payload.description;
    if (payload.logo !== undefined) dbPayload.logo = payload.logo;
    if (payload.coverImage !== undefined) dbPayload.cover_image = payload.coverImage;
    if (payload.establishedYear !== undefined) {
      dbPayload.established_year = Number(payload.establishedYear);
    }
    if (payload.isVerified !== undefined || payload.isLuxuryTier !== undefined) {
      dbPayload.is_verified = Boolean(payload.isVerified ?? payload.isLuxuryTier);
    }

    const { data, error } = await supabase
      .from('developers')
      .update(dbPayload)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return { success: true, developer: mapDeveloper(data) };
  },

  deleteDeveloper: async (id: string) => {
    const { error } = await supabase.from('developers').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return { success: true, message: 'Developer deleted.' };
  },

  getInsights: async () => {
    const { data, error } = await supabase
      .from('insights')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return { success: true, insights: (data || []).map(mapInsight) };
  },

  createInsight: async (payload: any) => {
    const dbPayload = {
      title: payload.title,
      slug: payload.slug || `${toSlug(payload.title)}-${Date.now().toString(36)}`,
      excerpt: payload.excerpt || '',
      content: payload.content || '',
      category: payload.category || 'MARKET_TRENDS',
      cover_image: payload.coverImage || '',
      reading_time_minutes: Number(payload.readingTimeMinutes ?? payload.readTimeMinutes ?? 4),
      tags: payload.tags || [],
      is_published: payload.isPublished ?? true,
      published_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('insights')
      .insert(dbPayload)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return { success: true, insight: mapInsight(data) };
  },

  deleteInsight: async (id: string) => {
    const { error } = await supabase.from('insights').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return { success: true, message: 'Insight deleted.' };
  },

  getUsers: async () => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return { success: true, users: (data || []).map(mapUser) };
  },

  updateUser: async (id: string, payload: any) => {
    const updates: Record<string, any> = {};
    if (payload.isActive !== undefined) updates.is_active = Boolean(payload.isActive);
    if (payload.role !== undefined) updates.role = payload.role;
    if (payload.name !== undefined) updates.name = payload.name;
    if (payload.phone !== undefined) updates.phone = payload.phone;

    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return { success: true, user: mapUser(data) };
  },

  getAuditLogs: async () => {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) throw new Error(error.message);
    return { success: true, logs: (data || []).map(mapAuditLog) };
  },
};
