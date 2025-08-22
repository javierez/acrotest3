# Website Template

Tasks
- [Property Subtype]
- [SEO Optimization]
- [Location Hierarchy: state (provincia), city (ciudad), neighborhood (barrio o municipio)]




Apply:
ALTER TABLE accounts
  ADD COLUMN tax_id VARCHAR(50) NULL COMMENT 'Tax identification number (CIF/NIF)',
  ADD COLUMN registry_details TEXT NULL COMMENT 'Commercial registry information',
  ADD COLUMN legal_email VARCHAR(255) NULL COMMENT 'Legal contact email address',
  ADD COLUMN jurisdiction VARCHAR(255) NULL COMMENT 'Legal jurisdiction and applicable courts';


  ALTER TABLE accounts
  ADD COLUMN privacy_email VARCHAR(255) NULL COMMENT 'Privacy/GDPR contact email address',
  ADD COLUMN dpo_email VARCHAR(255) NULL COMMENT 'Data Protection Officer email address';