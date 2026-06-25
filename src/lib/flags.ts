// Maps ISO-ish country/team codes used in the app to flag emoji.
// Using emoji avoids depending on external logo/flag image assets
// (which would otherwise raise licensing questions for federation crests).

const FLAG_MAP: Record<string, string> = {
  BRA: "🇧🇷", ARG: "🇦🇷", FRA: "🇫🇷", GER: "🇩🇪", ENG: "🇬🇧", ESP: "🇪🇸",
  POR: "🇵🇹", NED: "🇳🇱", ITA: "🇮🇹", BEL: "🇧🇪", CRO: "🇭🇷", URU: "🇺🇾",
  MEX: "🇲🇽", USA: "🇺🇸", JPN: "🇯🇵", KOR: "🇰🇷", MAR: "🇲🇦", SEN: "🇸🇳",
  GHA: "🇬🇭", NGA: "🇳🇬", AUS: "🇦🇺", CAN: "🇨🇦", DEN: "🇩🇰", SUI: "🇨🇭",
  POL: "🇵🇱", SRB: "🇷🇸", TUN: "🇹🇳", CMR: "🇨🇲", QAT: "🇶🇦", ECU: "🇪🇨",
  IRN: "🇮🇷", SAU: "🇸🇦", WAL: "🏴", COL: "🇨🇴", PER: "🇵🇪", CHL: "🇨🇱",
  SWE: "🇸🇪", RUS: "🇷🇺", PAR: "🇵🇾", CRC: "🇨🇷", ALG: "🇩🇿", EGY: "🇪🇬",
  IVC: "🇨🇮", ZAF: "🇿🇦", NZL: "🇳🇿", JAM: "🇯🇲", PAN: "🇵🇦",
};

export function flagFor(code: string): string {
  return FLAG_MAP[code?.toUpperCase()] || "🏳️";
}
