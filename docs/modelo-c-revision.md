# USTAY · Modelo C · revisión de la versión 0.1

Los textos en español solo se cargan con Vite en desarrollo. La página de Nosotros conserva su contenido en /nosotros durante la revisión. El mapa en /sitemap reúne las rutas disponibles.

## Alcance comprobado

- React y la API Express existente con PostgreSQL. No se migró a NestJS o Prisma.
- Pruebas locales de consultas y reclamaciones en modelo_c_prueba. Los datos de prueba permanecen en la base local. No usar información personal real.
- El comprobante de prueba se genera después del guardado. No hay envío de correo, expediente administrativo ni seguimiento de plazos.
- Los enlaces de registro y alta de Partner son informativos. Falta aprobación y registro de aceptación por versión.
- Pendientes de implementación operativa la gestión de consentimientos, auditoría de cookies, contratos, reservas, cobros, reembolsos y liquidaciones.
- Antes de publicar se requiere revisión legal, datos verificados del proveedor, versión en inglés revisada y pruebas de las integraciones externas.

## Datos pendientes por página

- /legal/terms — IP_OWNER, LEGAL_ADDRESS, LEGAL_NAME, MINIMUM_AGE_POLICY, PAYMENT_PROVIDER, REAL_ESTATE_REGISTRATION, RUC, SECURITY_CONTACT, SUPPORT_EMAIL
- /legal/privacy — AUTH_PROVIDER, AUTH_REGION, BASIS_ACCOUNT, BASIS_COMPLAINTS, BASIS_PARTNER, BASIS_PAYMENT, BASIS_RENTAL, BASIS_SEARCH, BASIS_SECURITY, BASIS_VERIFICATION, CLOUDINARY_ENTITY, CLOUDINARY_REGION, DATABASE_PROVIDER, DATABASE_REGION, DATA_BANK_REGISTRATIONS, HOSTING_PROVIDER, HOSTING_REGION, LEGAL_ADDRESS, LEGAL_NAME, MAP_PROVIDER, MAP_REGION, MINIMUM_AGE_POLICY, OTHER_PROCESSORS, OTHER_PROCESSOR_PURPOSES, OTHER_PROCESSOR_REGIONS, PAYMENT_PROVIDER, PAYMENT_REGION, PRIVACY_EMAIL, PRIVACY_REQUEST_CHANNEL, PRIVATE_STORAGE_PROVIDER, PRIVATE_STORAGE_REGION, RESEND_ENTITY, RESEND_REGION, RETENTION_ACCOUNT, RETENTION_COMPLAINTS, RETENTION_CONTRACTS_PAYMENTS, RETENTION_LOGS_CONSENTS, RETENTION_MESSAGES, RETENTION_VERIFICATION, RUC, SECURITY_MEASURES_SUMMARY, SIGNATURE_PROVIDER, SIGNATURE_REGION, TRANSFER_DETAILS
- /legal/cookies — COOKIE_CATEGORY, COOKIE_DURATION, COOKIE_NAME, COOKIE_PROVIDER, COOKIE_PURPOSE, STORAGE_TYPE
- /faq — COVERAGE_DESCRIPTION, SETTLEMENT_POLICY, STUDENT_FREE_ACCESS_POLICY
- /sitemap — Revisión editorial
- /complaints — LEGAL_ADDRESS, LEGAL_NAME, RUC
- /safety — Revisión editorial
- /legal/partner-terms — Revisión editorial
- /legal/advertising — AD_PLANS, AD_RANKING_RULES, AD_RENEWAL_POLICY, AD_UNAVAILABLE_ROOM_POLICY
- /legal/refunds — AD_REFUND_AFTER_START, AD_REFUND_BEFORE_START, AD_UNAVAILABLE_ROOM_POLICY, LEASE_TERMINATION_POLICY, REFUND_BEFORE_CONFIRMATION, REFUND_EXCEPTION_POLICY, REFUND_MATERIAL_MISMATCH, REFUND_METHOD, REFUND_PARTNER_CANCELLATION, REFUND_REQUEST_CHANNEL, REFUND_TENANT_BEFORE_MOVE_IN, REFUND_TIMEFRAME
- /contact — OTHER_SUPPORT_CHANNELS, PRIVACY_EMAIL, SECURITY_CONTACT, SUPPORT_EMAIL, SUPPORT_HOURS
- /legal/community — Revisión editorial
- /legal/listings — Revisión editorial
- /legal/reservations — BOOKING_CONFIRMATION_RULES, HOLD_POLICY, SIGNATURE_METHOD
- /legal/payments — DEPOSIT_HANDLING_POLICY, FUNDS_FLOW_DESCRIPTION, PAYMENT_METHODS, PAYMENT_PROVIDER, REFUND_REQUEST_CHANNEL, SETTLEMENT_POLICY
