// Add an entry only after the owner supplies a sanitized file and confirms publication rights.
export interface ApprovedScreenshot {
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
}
export const approvedScreenshots: Readonly<Record<string, readonly ApprovedScreenshot[]>> = {
  'fuel-station-erp': [],
  'cloakroom-communication-platform': [],
  'cloakroom-flutter-mobile': [],
  'nordic-bank-api': [],
  'fuel-station-mobile-app': [],
};
