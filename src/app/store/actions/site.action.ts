import { SITE } from "../../config/types";

export class LoadSites {
  static readonly type = '[Site] Load Sites';
}

export class SelectSite {
  static readonly type = '[Site] Select Site';
  constructor(public payload: SITE) {}
}

export class LoadSiteById {
  static readonly type = '[Site] Load Site By Id';
   constructor(public payload: {siteId: string}) {}
}