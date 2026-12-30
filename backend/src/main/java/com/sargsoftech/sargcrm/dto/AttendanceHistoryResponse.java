package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.AttendanceCloseReason;
import com.sargsoftech.sargcrm.entity.AttendanceType;

import java.time.Instant;

public record AttendanceHistoryResponse(
        String id,
        Instant startedAt,
        Instant checkedOutAt,
        AttendanceType type,
        AttendanceCloseReason closeReason,
        long durationSeconds,
        boolean reviewRequired
) {
}
