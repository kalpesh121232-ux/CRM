package com.sargsoftech.sargcrm.dto;

import java.time.Instant;
import java.util.List;

public record AttendanceSummaryResponse(
        boolean checkedIn,
        Instant startedAt,
        long regularSecondsToday,
        long regularSecondsThisWeek,
        long overtimeSecondsThisWeek,
        long weeklyTargetSeconds,
        List<AttendanceDayResponse> week
) {
}
