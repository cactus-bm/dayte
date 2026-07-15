/**
 * dayte — a day-friendly library for business dates.
 *
 * dayte treats the calendar day as the fundamental unit. A business date is
 * not a truncated timestamp: there is no time of day, timezone, or instant
 * anywhere in the model. A *representation* is a date exactly as written;
 * every representation covers a *wyndow* — the contiguous, inclusive span of
 * days it denotes — so a bare year (2025) covers 2025-01-01 to 2025-12-31.
 *
 * It borrows a small subset of EDTF (Extended Date/Time Format) syntax:
 * calendar dates (a year, a year-month, a full day), masked dates using "X",
 * and bounded intervals ("/"). It does not model uncertainty/approximation,
 * seasons, or sets. A representation is kept exactly as written, has a single
 * canonical string form, is representable as a JSON string, and round-trips
 * losslessly; representations that cover the same days (e.g. 2025 and
 * 2025-XX-XX) are distinct but their .wyndow is equal.
 *
 * This package is pre-alpha and unreleased; it currently exposes only a
 * version constant.
 */

export const VERSION = "0.0.1-dev.0";
