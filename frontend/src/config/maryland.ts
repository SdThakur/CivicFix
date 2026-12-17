/** Maryland's 24 local jurisdictions (23 counties + Baltimore City), grouped by region. */
export const MARYLAND_REGIONS: { region: string; jurisdictions: string[] }[] = [
  { region: 'Western Maryland', jurisdictions: ['Garrett', 'Allegany', 'Washington'] },
  { region: 'Capital Region', jurisdictions: ['Frederick', 'Montgomery', "Prince George's"] },
  {
    region: 'Central Maryland',
    jurisdictions: ['Baltimore City', 'Baltimore County', 'Anne Arundel', 'Carroll', 'Harford', 'Howard'],
  },
  { region: 'Southern Maryland', jurisdictions: ['Calvert', 'Charles', "St. Mary's"] },
  {
    region: 'Eastern Shore',
    jurisdictions: ['Cecil', 'Kent', "Queen Anne's", 'Caroline', 'Talbot', 'Dorchester', 'Wicomico', 'Somerset', 'Worcester'],
  },
];

export const MARYLAND_JURISDICTION_COUNT = MARYLAND_REGIONS.reduce((n, r) => n + r.jurisdictions.length, 0);
