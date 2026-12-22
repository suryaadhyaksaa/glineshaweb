export interface NavItem {
  label: string;
  href: string;
}

export interface PreviewCardPlaceholder {
  id: string;
  category: string;
  title: string;
  description: string;
  statusLabel: string;
  href: string;
}

export interface CommunityStatItem {
  id: string;
  label: string;
  value: number;
  suffix?: string;
  description: string;
}

export interface SiteDesignConfig {
  brandName: string;
  tagline: string;
  shortDescription: string;
  aboutHeadline: string;
  aboutSummary: string;
  aboutMissionNote: string;
  contactEmailPlaceholder: string;
  locationPlaceholder: string;
}
