// site.state.ts
import { inject, Injectable } from '@angular/core';
import { Action, Selector, State, StateContext } from '@ngxs/store';
import { tap, catchError, EMPTY } from 'rxjs';

import { SiteService } from '../../services/site-service/site.service';
import { SITE } from '../../config/types';
import { SITESTATEMODEL } from '../state.model';
import { LoadSiteById, LoadSites, SelectSite } from '../actions/site.action';
import { Logout } from '../actions/auth.action';

const SITE_DEFAULTS: SITESTATEMODEL = {
  sites: [],
  selectedSite: null,
  siteById: null
}

@State<SITESTATEMODEL>({
  name: 'site',
  defaults: SITE_DEFAULTS,
})
@Injectable()
export class SiteState {
  private siteService = inject(SiteService);

  @Selector()
  static sites(state: SITESTATEMODEL): SITE[] {
    return state.sites;
  }

  @Selector()
  static selectedSite(state: SITESTATEMODEL): SITE | null {
    return state.selectedSite;
  }

  @Selector()
  static selectedSiteById(state: SITESTATEMODEL): SITE | null {
    return state.siteById;
  }

  @Action(LoadSites)
  loadSites(ctx: StateContext<SITESTATEMODEL>) {
    return this.siteService.getAllSites().pipe(
      tap((sites: any) => {
        ctx.patchState({
          sites,
          selectedSite: sites[0] ?? null,
        });
      }),
      catchError((err) => {
        console.error(err);
        return EMPTY;
      })
    );
  }

  @Action(SelectSite)
  selectSite(ctx: StateContext<SITESTATEMODEL>, action: SelectSite) {
    ctx.patchState({ selectedSite: action.payload });
  }

  @Action(LoadSiteById)
  loadSiteById(ctx: StateContext<SITESTATEMODEL>, action: LoadSiteById) {
    return this.siteService.getSiteById(action.payload).pipe(
      tap((site: any) => {
        ctx.patchState({
          siteById: site
        });
      }),
      catchError((err) => {
        console.error(err);
        return EMPTY;
      })
    )
  }

  @Action(Logout)
  clear(ctx: StateContext<SITESTATEMODEL>) {
    ctx.setState({ ...SITE_DEFAULTS });
  }
}