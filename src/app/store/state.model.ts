import { FOOTFALL, SITE, ENTRYEXIT, OCCUPANCY, DWELL, DEMOGRAPHICS } from "../config/types";

export interface SITESTATEMODEL {
    sites: SITE[];
    selectedSite: SITE | null;
    siteById: SITE | null
}

export interface ANALYTICSSTATEMODEL {
    footfall: FOOTFALL | null;
    occupancy: OCCUPANCY | null;
    dwell: DWELL | null;
    demographics: DEMOGRAPHICS | null;
    entryExit: ENTRYEXIT | null;
    yesterdayFootfall: FOOTFALL | null;
    yesterdayDwell: DWELL | null;
}

export interface NOTIFICATIONSTATEMODEL {
    notifications: ENTRYEXIT | null;
}