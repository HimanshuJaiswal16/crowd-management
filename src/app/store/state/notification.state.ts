import { Action, Selector, State, StateContext } from "@ngxs/store";
import { ANALYTICSSTATEMODEL, NOTIFICATIONSTATEMODEL } from "../state.model";
import { inject, Injectable } from "@angular/core";
import { AnalyticsService } from "../../services/analytics-service/analytics.service";
import { ENTRYEXIT } from "../../config/types";
import { LoadNotification } from "../actions/notification.action";
import { catchError, EMPTY, tap } from "rxjs";

@State<NOTIFICATIONSTATEMODEL>({
    name: 'notification',
    defaults: {
        notifications: null
    },
})
@Injectable()
export class NotificationState {
    private analyticsService = inject(AnalyticsService);

    @Selector()
    static notifications(state: NOTIFICATIONSTATEMODEL): ENTRYEXIT | null {
        return state.notifications;
    }

    @Action(LoadNotification)
    loadNotification(ctx: StateContext<NOTIFICATIONSTATEMODEL>, action: LoadNotification) {
        return this.analyticsService.getEntryExit(action.payload).pipe(
            tap((notifications: any) => {
                ctx.patchState({ notifications })
            }),
            catchError((err) => {
                console.error(err);
                return EMPTY;
            })
        );
    };

}