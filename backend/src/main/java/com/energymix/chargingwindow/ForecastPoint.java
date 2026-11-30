package com.energymix.chargingwindow;

import java.time.OffsetDateTime;

public record ForecastPoint(OffsetDateTime from, double cleanPercentage) {
}
