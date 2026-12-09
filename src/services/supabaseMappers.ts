export function mapUser(row: any): any {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    phone: row.phone || undefined,
    avatar: row.avatar || undefined,
    isActive: row.is_active ?? true,
    lastLogin: row.last_login,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapBroker(row: any): any {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    user: row.user ? mapUser(row.user) : row.user_id,
    reraNumber: row.rera_number,
    brn: row.brn,
    agencyName: row.agency_name,
    title: row.title,
    photoUrl: row.photo_url,
    bio: row.bio,
    languages: row.languages || [],
    specializations: row.specializations || [],
    experienceYears: row.experience_years,
    totalSalesVolumeAED: Number(row.total_sales_volume_aed || 0),
    commissionSplitPct: Number(row.commission_split_pct || 60),
    activeListingsCount: row.active_listings_count || 0,
    rating: Number(row.rating || 4.9),
    reviewsCount: row.reviews_count || 0,
    isVerified: row.is_verified ?? true,
    isActive: row.is_active ?? true,
    whatsappNumber: row.whatsapp_number,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapProperty(row: any): any {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    slug: row.slug,
    referenceNumber: row.reference_number,
    description: row.description,
    purpose: row.purpose,
    propertyType: row.property_type,
    category: row.category_id,
    priceAED: Number(row.price_aed || 0),
    rentalFrequency: row.rental_frequency,
    serviceChargesAED: row.service_charges_aed != null ? Number(row.service_charges_aed) : undefined,
    bedrooms: Number(row.bedrooms || 0),
    bathrooms: Number(row.bathrooms || 0),
    builtUpAreaSqFt: Number(row.built_up_area_sqft || 0),
    plotAreaSqFt: row.plot_area_sqft != null ? Number(row.plot_area_sqft) : undefined,
    location: row.location || 'Dubai',
    community: row.community,
    subCommunity: row.sub_community,
    developer: row.developer,
    project: row.project,
    furnishing: row.furnishing,
    completionStatus: row.completion_status,
    handoverDate: row.handover_date,
    paymentPlan: row.payment_plan,
    amenities: row.amenities || [],
    images: row.images || [],
    featuredImage: row.featured_image,
    videoUrl: row.video_url,
    virtualTourUrl: row.virtual_tour_url,
    floorPlans: row.floor_plans || [],
    nearbyPlaces: row.nearby_places || [],
    assignedBroker: row.assigned_broker ? mapBroker(row.assigned_broker) : row.assigned_broker_id,
    status: row.status,
    isFeatured: Boolean(row.is_featured),
    isNewLaunch: Boolean(row.is_new_launch),
    luxuryCollection: row.luxury_collection,
    views: row.views || [],
    seo: row.seo || {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapLead(row: any): any {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    leadId: row.lead_id,
    name: row.name,
    email: row.email,
    mobile: row.mobile,
    isAnonymous: Boolean(row.is_anonymous),
    assignedRM: row.assigned_rm,
    projectName: row.project_name,
    preferredContactMethod: row.preferred_contact_method,
    property: row.property ? mapProperty(row.property) : row.property_id,
    broker: row.broker ? mapBroker(row.broker) : row.broker_id,
    source: row.source,
    campaign: row.campaign,
    leadType: row.lead_type,
    message: row.message,
    status: row.status,
    estimatedBudgetAED: row.estimated_budget_aed != null ? Number(row.estimated_budget_aed) : undefined,
    notes: row.notes || [],
    followUpDate: row.follow_up_date,
    lastActivity: row.last_activity,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapClient(row: any): any {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    user: row.user_id,
    name: row.name,
    email: row.email,
    mobile: row.mobile,
    nationality: row.nationality,
    residenceCountry: row.residence_country,
    buyingIntent: row.buying_intent,
    budgetMinAED: Number(row.budget_min_aed || 0),
    budgetMaxAED: Number(row.budget_max_aed || 0),
    preferredLocations: row.preferred_locations || [],
    preferredBedrooms: row.preferred_bedrooms || [],
    assignedBroker: row.assigned_broker ? mapBroker(row.assigned_broker) : row.assigned_broker_id,
    notes: row.notes || '',
    tags: row.tags || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCommission(row: any): any {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    transactionId: row.transaction_id,
    property: row.property ? mapProperty(row.property) : row.property_id,
    broker: row.broker ? mapBroker(row.broker) : row.broker_id,
    client: row.client_id,
    salePriceAED: Number(row.sale_price_aed || 0),
    grossCommissionPct: Number(row.gross_commission_pct || 2),
    grossCommissionAED: Number(row.gross_commission_aed || 0),
    brokerSplitPct: Number(row.broker_split_pct || 60),
    netBrokerCommissionAED: Number(row.net_broker_commission_aed || 0),
    companyCommissionAED: Number(row.company_commission_aed || 0),
    status: row.status,
    closedDate: row.closed_date,
    paidDate: row.paid_date,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCommunity(row: any): any {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    slug: row.slug,
    location: row.location_id,
    tagline: row.tagline,
    description: row.description,
    coverImage: row.cover_image,
    gallery: row.gallery || [],
    avgPricePerSqFtAED: Number(row.avg_price_per_sqft_aed || 0),
    lifestyleTags: row.lifestyle_tags || [],
    isFeatured: Boolean(row.is_featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapDeveloper(row: any): any {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    slug: row.slug,
    logo: row.logo,
    coverImage: row.cover_image,
    description: row.description,
    establishedYear: row.established_year,
    flagshipProjects: row.flagship_projects || [],
    isVerified: Boolean(row.is_verified),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapInsight(row: any): any {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    category: row.category,
    coverImage: row.cover_image,
    author: row.author || { name: 'Crestshore Research Team', role: 'Dubai Market Strategist' },
    readingTimeMinutes: row.reading_time_minutes || 4,
    tags: row.tags || [],
    isPublished: Boolean(row.is_published),
    publishedAt: row.published_at,
    seo: row.seo || {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapWebsiteContent(row: any): any {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    hero: row.hero,
    featuredSectionTitle: row.featured_section_title,
    featuredSectionSubtitle: row.featured_section_subtitle,
    consultationBanner: row.consultation_banner,
    announcementBanner: row.announcement_banner,
    contactInfo: row.contact_info,
    socialLinks: row.social_links,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapAuditLog(row: any): any {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    action: row.action,
    performedBy: row.performed_by,
    userEmail: row.user_email,
    userRole: row.user_role,
    ipAddress: row.ip_address,
    userAgent: row.user_agent,
    targetModel: row.target_model,
    targetId: row.target_id,
    details: row.details,
    createdAt: row.created_at,
  };
}
