export interface AddressSuggestion {
  id: string;
  weergavenaam: string;
  score: number;
}

export interface AddressDetails {
  id: string;
  straatnaam: string;
  huisnummer: string;
  huisletter?: string;
  huisnummertoevoeging?: string;
  postcode: string;
  woonplaatsnaam: string;
  gemeentenaam: string;
  gemeentecode: string;
  centroide_ll?: string;
  rdCoords?: { x: number; y: number } | null;
}

export interface QuestionOption {
  v: string;
  label: string;
}

export interface Question {
  id: string;
  text: string;
  options: QuestionOption[];
}

export interface Activity {
  id: string;
  label: string;
  description: string;
  iconName: string; // Refers to lucide-react icon component names
  questions: Question[];
}

export interface CheckResult {
  status: "vrij" | "plichtig" | "twijfel";
  title: string;
  reason: string;
  aandachtspunten: string[];
  vervolgstappen: string[];
  kostenIndicatie: string;
  dsoConnectionStatus?: string;
}
