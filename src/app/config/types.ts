import { SEVERITY } from "./enums";

export type GENDER = 'male' | 'female' | 'other' | 'unknown';

export interface SITE {
  city: string;
  country: string;
  name: string;
  siteId: string;
  timezone: string;
  zones: ZONE[];
};

export interface ZONE {
  name: string;
  securityLevel: string;
  zoneId: string;
};

export interface FOOTFALL {
  siteId: string,
  fromUtc: number,
  toUtc: number;
  footfall: number
};

export interface OCCUPANCYBUCKET {
  utc: number,
  local: string,
  avg: number
}

export interface OCCUPANCY {
  siteId: string;
  fromUtc: number;
  toUtc: number;
  timezone: string;
  buckets: OCCUPANCYBUCKET[];
};

export interface DWELL {
  siteId: string;
  fromUtc: number;
  toUtc: number;
  avgDwellMinutes: number;
  dwellRecords: number;
};

export interface DEMOGRAPHICSBUCKET {
  utc: number;
  local: string;
  male: number;
  female: number;
}

export interface DEMOGRAPHICS {
  siteId: string;
  fromUtc: number;
  toUtc: number;
  timezone: string;
  buckets: DEMOGRAPHICSBUCKET[];
}

export interface ENTRYEXIT {
  siteId: string,
  fromUtc: number,
  toUtc: number,
  pageSize: number,
  pageNumber: number,
  totalRecords: number,
  totalPages: number,
  records: USERENTRYEXIT[]
}

export interface USERENTRYEXIT {
  personId: string,
  personName: string,
  gender: GENDER,
  zoneId: string,
  zoneName: string,
  severity: SEVERITY,
  entryUtc: number,
  entryLocal: string,
  exitUtc: number,
  exitLocal: string,
  dwellMinutes: number
}

export interface FOOTFALLPAYLOAD {
  siteId: string;
  fromUtc: number;
  toUtc: number;
};

export interface DWELLPAYLOAD {
  siteId: string;
  fromUtc: number;
  toUtc: number;
};

export interface OCCUPANCYPAYLOAD {
  siteId: string;
  fromUtc: number;
  toUtc: number;
};

export interface DEMOGRAPHICSPAYLOAD {
  siteId: string;
  fromUtc: number;
  toUtc: number;
};

export interface ENTRYEXITPAYLOAD {
  siteId: string;
  fromUtc: number;
  toUtc: number;
  pageSize?: number;
  pageNumber?: number;
};

