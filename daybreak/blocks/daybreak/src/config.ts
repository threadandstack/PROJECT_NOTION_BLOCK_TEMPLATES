/**
 * The few things about the page that are personal to whoever uses it. Change
 * them here; nothing else in the page needs to know where you are.
 */

/**
 * Where the weather, and the sunrise and sunset the photographs follow, are
 * read for. Two decimal places is plenty: near enough for the sky, vague
 * enough to be nobody's address. `timezone` is an IANA name such as
 * "Europe/London" or "America/New_York".
 *
 * The coordinates are sent to Open-Meteo for the forecast. Nothing else is.
 */
export const PLACE = { name: "London", latitude: 51.51, longitude: -0.13, timezone: "Europe/London" }

/**
 * A few words for the top-left corner, such as your name or your studio's.
 * Leave it empty for no mark. To use a logo instead, draw it as an inline SVG
 * with fill="currentColor" where App.tsx shows MARK, so it takes each
 * photograph's tint the way the words do.
 */
export const MARK = ""
