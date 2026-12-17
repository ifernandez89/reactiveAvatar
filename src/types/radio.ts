export interface RadioStation {
  id: string;
  name: string;
  formatLabel: string;
  /** Verified direct stream URL, or null when pending WorldRadio catalog resolution */
  streamUrl: string | null;
  /** Optional Radio Browser search query used only to resolve unconfigured catalog entries */
  catalogSearchName?: string;
  sourceNote: string;
}
