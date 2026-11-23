export interface LegalSection {
  id: string;
  title: string;
  content: string;
}

export interface LegalDocument {
  version: string;
  effectiveDate: string;
  sections: LegalSection[];
  complianceNotice: string;
}

export interface LegalDocsConfig {
  terms: LegalDocument;
  privacy: LegalDocument;
  updatedAt: string;
  updatedBy?: string;
}
