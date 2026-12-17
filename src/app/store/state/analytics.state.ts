import { Action, Selector, State, StateContext } from "@ngxs/store";
import { ANALYTICSSTATEMODEL } from "../state.model";
import { inject, Injectable } from "@angular/core";
import { AnalyticsService } from "../../services/analytics-service/analytics.service";
import { DEMOGRAPHICS, DWELL, ENTRYEXIT, FOOTFALL, OCCUPANCY } from "../../config/types";
import { LoadDemographics, LoadDwell, LoadEntryExit, LoadFootfall, LoadOccupancy, LoadYesterdayDwell, LoadYesterdayFootfall } from "../actions/analytics.action";
import { catchError, tap } from "rxjs/operators";
import { EMPTY } from "rxjs";
import { Logout } from "../actions/auth.action";

const ANALYTICS_DEFAULTS: ANALYTICSSTATEMODEL = {
    footfall: null,
    occupancy: null,
    dwell: null,
    demographics: null,
    entryExit: null,
    yesterdayFootfall: null,
    yesterdayDwell: null,
};

@State<ANALYTICSSTATEMODEL>({
    name: 'analytics',
    defaults: ANALYTICS_DEFAULTS,
})
@Injectable()
export class AnalyticsState {
    private analyticsService = inject(AnalyticsService);

    @Selector()
    static footfall(state: ANALYTICSSTATEMODEL): FOOTFALL | null {
        return state.footfall;
    };

    @Selector()
    static occupancy(state: ANALYTICSSTATEMODEL): OCCUPANCY | null {
        return state.occupancy;
    };

    @Selector()
    static dwell(state: ANALYTICSSTATEMODEL): DWELL | null {
        return state.dwell;
    };

    @Selector()
    static demographics(state: ANALYTICSSTATEMODEL): DEMOGRAPHICS | null {
        return state.demographics;
    };

    @Selector()
    static entryExit(state: ANALYTICSSTATEMODEL): ENTRYEXIT | null {
        return state.entryExit;
    };

    @Selector()
    static yesterdayFootfall(state: ANALYTICSSTATEMODEL): FOOTFALL | null {
        return state.yesterdayFootfall;
    }

    @Selector()
    static yesterdayDwell(state: ANALYTICSSTATEMODEL): DWELL | null {
        return state.yesterdayDwell;
    }

    @Action(LoadFootfall)
    loadFootFall(ctx: StateContext<ANALYTICSSTATEMODEL>, action: LoadFootfall) {
        return this.analyticsService.getFootfall(action.payload).pipe(
            tap((footfall: any) => {
                ctx.patchState({ footfall });
            }),
            catchError((err) => {
                console.error(err);
                return EMPTY;
            })
        );
    };

    @Action(LoadYesterdayFootfall)
    loadYesterdayFootFall(ctx: StateContext<ANALYTICSSTATEMODEL>, action: LoadYesterdayFootfall) {
        return this.analyticsService.getFootfall(action.payload).pipe(
            tap((yesterdayFootfall: any) => {
                ctx.patchState({ yesterdayFootfall });
            }),
            catchError((err) => {
                console.error(err);
                return EMPTY;
            })
        );
    };

    @Action(LoadEntryExit)
    loadEntryExit(ctx: StateContext<ANALYTICSSTATEMODEL>, action: LoadEntryExit) {
        return this.analyticsService.getEntryExit(action.payload).pipe(
            tap((entryExit: any) => {
                ctx.patchState({ entryExit })
            }),
            catchError((err) => {
                console.error(err);
                return EMPTY;
            })
        );
    };

    @Action(LoadOccupancy)
    loadOccupancy(ctx: StateContext<ANALYTICSSTATEMODEL>, action: LoadOccupancy) {
        return this.analyticsService.getOccupancy(action.payload).pipe(
            tap((occupancy: any) => {
                ctx.patchState({ occupancy })
            }),
            catchError((err) => {
                console.error(err);
                return EMPTY;
            })
        );
    };

    @Action(LoadDwell)
    loadDwell(ctx: StateContext<ANALYTICSSTATEMODEL>, action: LoadDwell) {
        return this.analyticsService.getDwell(action.payload).pipe(
            tap((dwell: any) => {
                ctx.patchState({ dwell })
            }),
            catchError((err) => {
                console.error(err);
                return EMPTY;
            })
        );
    };

    @Action(LoadYesterdayDwell)
    loadYesterdayDwell(ctx: StateContext<ANALYTICSSTATEMODEL>, action: LoadYesterdayDwell) {
        return this.analyticsService.getDwell(action.payload).pipe(
            tap((yesterdayDwell: any) => {
                ctx.patchState({ yesterdayDwell })
            }),
            catchError((err) => {
                console.error(err);
                return EMPTY;
            })
        );
    };

    @Action(LoadDemographics)
    loadDemographics(ctx: StateContext<ANALYTICSSTATEMODEL>, action: LoadDemographics) {
        return this.analyticsService.getDemographics(action.payload).pipe(
            tap((demographics: any) => {
                ctx.patchState({ demographics })
            }),
            catchError((err) => {
                console.error(err);
                return EMPTY;
            })
        );
    };

    @Action(Logout)
    clear(ctx: StateContext<ANALYTICSSTATEMODEL>) {
        ctx.setState({ ...ANALYTICS_DEFAULTS });
    }

}