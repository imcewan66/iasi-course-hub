import Constants from 'expo-constants';

const extra = (Constants.expoConfig && Constants.expoConfig.extra) || {};

export const config = {
  siteUrl: extra.siteUrl || 'https://www.infini.ski',
  membersUrl: extra.membersUrl || 'https://www.infini.ski/members',
  bookingUrl: extra.bookingUrl || 'https://www.infini.ski/book',
  contactEmail: extra.contactEmail || 'info@infini.ski',
  contactPhone: extra.contactPhone || '+441234567890',
};
