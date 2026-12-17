import { DEMOGRAPHICSPAYLOAD, DWELLPAYLOAD, ENTRYEXITPAYLOAD, FOOTFALLPAYLOAD, OCCUPANCYPAYLOAD } from "../../config/types";

export class LoadFootfall {
    static readonly type = '[Analytics] Load Footfall';
    constructor(public payload: FOOTFALLPAYLOAD) {}
}

export class LoadYesterdayFootfall {
    static readonly type = '[Analytics] Load Yesterday Footfall';
    constructor(public payload: FOOTFALLPAYLOAD) {}
}

export class LoadOccupancy {
    static readonly type = '[Analytics] Load Occupancy';
    constructor(public payload: OCCUPANCYPAYLOAD) {}
}

export class LoadDwell {
    static readonly type = '[Analytics] Load Dwell';
    constructor(public payload: DWELLPAYLOAD) {}
}

export class LoadYesterdayDwell {
    static readonly type = '[Analytics] Load Yesterday Dwell';
    constructor(public payload: DWELLPAYLOAD) {}
}

export class LoadDemographics {
    static readonly type = '[Analytics] Load Demographics';
    constructor(public payload: DEMOGRAPHICSPAYLOAD) {}
}

export class LoadEntryExit {
    static readonly type = '[Analytics] Load Entry-Exit';
    constructor(public payload: ENTRYEXITPAYLOAD) {}
}
