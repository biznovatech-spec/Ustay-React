# Datos que faltan en los textos legales

Las páginas legales se escriben en `src/presentation/modelo/paginas.json`.
Donde falta un dato hay una marca `{{NOMBRE}}` y la web la pinta como
«Pendiente de confirmar». El panel no deja publicar un texto mientras le quede una,
así que las páginas siguen saliendo como borrador sin vigencia oficial.

Google enlaza la política de privacidad y los términos desde su pantalla de
consentimiento, así que esos dos los ve cualquiera que entre con su cuenta.

Hoy faltan **74 datos distintos** en 9 páginas.

| Página | Datos |
| --- | --- |
| Términos y condiciones (`/legal/terms`) | 9 |
| Política de privacidad (`/legal/privacy`) | 44 |
| Pagos, garantías y liquidaciones (`/legal/payments`) | 6 |
| Cancelaciones y reembolsos (`/legal/refunds`) | 12 |
| Reservas (`/legal/reservations`) | 3 |
| Publicidad (`/legal/advertising`) | 4 |
| Contacto (`/contact`) | 5 |
| Preguntas frecuentes (`/faq`) | 3 |
| Libro de reclamaciones (`/complaints`) | 3 |

Un dato que sale en dos páginas lleva su marca en cada una: se rellenan las dos.

## Lo que ya sabemos del proyecto

Esto sale del código, no hace falta preguntarlo. Sirve para los datos de
infraestructura de la política de privacidad.

| Qué | Qué usa hoy | Dónde mirarlo |
| --- | --- | --- |
| Fotos y documentos | Cloudinary | `src/config/cloudinary.ts` en la API |
| Correo | Gmail por nodemailer, no Resend | `src/shared/mailer.ts` en la API |
| Acceso externo | Google (perfil y correo) | `src/config/passport.ts` en la API |
| Mapas | OpenStreetMap | `src/presentation/partner/components/MapaLeaflet.jsx` |
| Rutas a la universidad | openrouteservice | `src/modules/geolocalizacion` en la API |
| Base de datos | PostgreSQL en el mismo VPS, no un servicio gestionado | Dokploy |
| Chatbot | n8n propio, sin IA | `docs/chatbot-n8n.md` en la API |
| Pasarela de pagos | **ninguna**: no hay cobro en línea | no aparece en el código |
| Firma electrónica | **ninguna**: la aceptación se guarda como registro | tabla `aceptacion_legal` |

Las dos últimas importan: la plantilla da por hecho que existen y hoy no.
Decir en un texto legal que se usa una pasarela sería falso.

Falta saber el proveedor del VPS y en qué país está. De ahí salen el alojamiento,
la base de datos y el almacenamiento privado.

## Los datos, página por página

### Términos y condiciones — `/legal/terms`

**LEGAL_NAME** · también en Política de privacidad, Libro de reclamaciones

> Viveaca es una plataforma de alojamiento universitario operada por {{LEGAL_NAME}}, RUC {{RUC}}, con domicilio en {{LEGAL_ADDRESS}} y contacto {{SUPPORT_EMAIL}}. Facilita la búsqueda, publicación, comunicación, solicitudes, reservas y gestión de alquileres de habitaciones cercanas a universidades. También ofrece herramientas de contratación, pagos y publicidad cuando estén habilitadas bajo sus cond…

**RUC** · también en Política de privacidad, Libro de reclamaciones

> Viveaca es una plataforma de alojamiento universitario operada por {{LEGAL_NAME}}, RUC {{RUC}}, con domicilio en {{LEGAL_ADDRESS}} y contacto {{SUPPORT_EMAIL}}. Facilita la búsqueda, publicación, comunicación, solicitudes, reservas y gestión de alquileres de habitaciones cercanas a universidades. También ofrece herramientas de contratación, pagos y publicidad cuando estén habilitadas bajo sus cond…

**LEGAL_ADDRESS** · también en Política de privacidad, Libro de reclamaciones

> Viveaca es una plataforma de alojamiento universitario operada por {{LEGAL_NAME}}, RUC {{RUC}}, con domicilio en {{LEGAL_ADDRESS}} y contacto {{SUPPORT_EMAIL}}. Facilita la búsqueda, publicación, comunicación, solicitudes, reservas y gestión de alquileres de habitaciones cercanas a universidades. También ofrece herramientas de contratación, pagos y publicidad cuando estén habilitadas bajo sus cond…

**SUPPORT_EMAIL** · también en Contacto

> Viveaca es una plataforma de alojamiento universitario operada por {{LEGAL_NAME}}, RUC {{RUC}}, con domicilio en {{LEGAL_ADDRESS}} y contacto {{SUPPORT_EMAIL}}. Facilita la búsqueda, publicación, comunicación, solicitudes, reservas y gestión de alquileres de habitaciones cercanas a universidades. También ofrece herramientas de contratación, pagos y publicidad cuando estén habilitadas bajo sus cond…

**MINIMUM_AGE_POLICY** · también en Política de privacidad

> La página pública muestra información general, cobertura y publicaciones patrocinadas. El catálogo completo y las operaciones privadas requieren una cuenta. El registro está sujeto a {{MINIMUM_AGE_POLICY}}. Para contratar, el usuario debe contar con capacidad legal o representación suficiente. Proporciona información auténtica, actualízala y protege tus credenciales. Comunica accesos indebidos a {…

**SECURITY_CONTACT** · también en Contacto

> La página pública muestra información general, cobertura y publicaciones patrocinadas. El catálogo completo y las operaciones privadas requieren una cuenta. El registro está sujeto a {{MINIMUM_AGE_POLICY}}. Para contratar, el usuario debe contar con capacidad legal o representación suficiente. Proporciona información auténtica, actualízala y protege tus credenciales. Comunica accesos indebidos a {…

**PAYMENT_PROVIDER** · también en Política de privacidad, Pagos, garantías y liquidaciones

> El desglose previo identifica la renta, garantía, comisión de Viveaca, gastos y tributos aplicables, destinatarios y medios de pago. Las operaciones se procesarán mediante {{PAYMENT_PROVIDER}} conforme a las Condiciones de Pagos. No se efectuarán cobros recurrentes sin autorización. No se ofrece custodia de fondos, seguro ni garantía financiera por el mero uso de la plataforma; cualquier servicio …

**IP_OWNER**

> Los recursos propios pertenecen a {{IP_OWNER}} o sus licenciantes. Los usuarios conservan derechos sobre sus contenidos y autorizan su reproducción y exhibición en lo necesario para prestar el servicio y promocionar publicaciones contratadas. Deben contar con los permisos respectivos. La autorización no transfiere en general la titularidad de los contenidos.

**REAL_ESTATE_REGISTRATION**

> Se aplica la legislación peruana, sin perjuicio de normas imperativas que correspondan. Para asistencia escribe a {{SUPPORT_EMAIL}} o utiliza nuestro Libro de Reclamaciones. Datos de registro inmobiliario, si corresponde: {{REAL_ESTATE_REGISTRATION}}.

### Política de privacidad — `/legal/privacy`

**LEGAL_NAME** · también en Términos y condiciones, Libro de reclamaciones

> Viveaca es una plataforma de alojamiento universitario operada por {{LEGAL_NAME}}, RUC {{RUC}}, con domicilio en {{LEGAL_ADDRESS}} y contacto {{SUPPORT_EMAIL}}. Facilita la búsqueda, publicación, comunicación, solicitudes, reservas y gestión de alquileres de habitaciones cercanas a universidades. También ofrece herramientas de contratación, pagos y publicidad cuando estén habilitadas bajo sus cond…

**RUC** · también en Términos y condiciones, Libro de reclamaciones

> Viveaca es una plataforma de alojamiento universitario operada por {{LEGAL_NAME}}, RUC {{RUC}}, con domicilio en {{LEGAL_ADDRESS}} y contacto {{SUPPORT_EMAIL}}. Facilita la búsqueda, publicación, comunicación, solicitudes, reservas y gestión de alquileres de habitaciones cercanas a universidades. También ofrece herramientas de contratación, pagos y publicidad cuando estén habilitadas bajo sus cond…

**LEGAL_ADDRESS** · también en Términos y condiciones, Libro de reclamaciones

> Viveaca es una plataforma de alojamiento universitario operada por {{LEGAL_NAME}}, RUC {{RUC}}, con domicilio en {{LEGAL_ADDRESS}} y contacto {{SUPPORT_EMAIL}}. Facilita la búsqueda, publicación, comunicación, solicitudes, reservas y gestión de alquileres de habitaciones cercanas a universidades. También ofrece herramientas de contratación, pagos y publicidad cuando estén habilitadas bajo sus cond…

**MINIMUM_AGE_POLICY** · también en Términos y condiciones

> La página pública muestra información general, cobertura y publicaciones patrocinadas. El catálogo completo y las operaciones privadas requieren una cuenta. El registro está sujeto a {{MINIMUM_AGE_POLICY}}. Para contratar, el usuario debe contar con capacidad legal o representación suficiente. Proporciona información auténtica, actualízala y protege tus credenciales. Comunica accesos indebidos a {…

**PAYMENT_PROVIDER** · también en Términos y condiciones, Pagos, garantías y liquidaciones

> El desglose previo identifica la renta, garantía, comisión de Viveaca, gastos y tributos aplicables, destinatarios y medios de pago. Las operaciones se procesarán mediante {{PAYMENT_PROVIDER}} conforme a las Condiciones de Pagos. No se efectuarán cobros recurrentes sin autorización. No se ofrece custodia de fondos, seguro ni garantía financiera por el mero uso de la plataforma; cualquier servicio …

**PRIVACY_EMAIL** · también en Contacto

> {{LEGAL_NAME}}, RUC {{RUC}}, domicilio {{LEGAL_ADDRESS}}, es responsable de los tratamientos de Viveaca que se describen aquí. Contacto de privacidad: {{PRIVACY_EMAIL}}. La política se rige por la Ley 29733 y su reglamento.

**BASIS_ACCOUNT**

> | Nombre, correo, credenciales protegidas, idioma | Registro, autenticación y cuenta | {{BASIS_ACCOUNT}} |

**BASIS_SEARCH**

> | Universidad, campus, preferencias, favoritos | Búsqueda y personalización solicitada | {{BASIS_SEARCH}} |

**BASIS_VERIFICATION**

> | Teléfono, identificación y documentos justificados | Verificación y prevención de fraude | {{BASIS_VERIFICATION}} |

**BASIS_PARTNER**

> | Dirección, autorización de alquiler, fotografías y datos del Partner | Publicación, revisión y gestión | {{BASIS_PARTNER}} |

**BASIS_RENTAL**

> | Mensajes, visitas, solicitudes, reservas, contrato y evidencias de aceptación | Gestión de la relación y soporte | {{BASIS_RENTAL}} |

**BASIS_PAYMENT**

> | Importe, referencia de pago, facturación, cuenta de liquidación cuando proceda | Cobros, devoluciones y cumplimiento | {{BASIS_PAYMENT}} |

**BASIS_SECURITY**

> | IP, sesión, registros técnicos y reportes | Seguridad y atención de incidentes | {{BASIS_SECURITY}} |

**BASIS_COMPLAINTS**

> | Datos de reclamos y derechos personales | Atención y obligaciones legales | {{BASIS_COMPLAINTS}} |

**HOSTING_PROVIDER**

> | {{HOSTING_PROVIDER}} | Alojamiento y registros técnicos | {{HOSTING_REGION}} |

**HOSTING_REGION**

> | {{HOSTING_PROVIDER}} | Alojamiento y registros técnicos | {{HOSTING_REGION}} |

**DATABASE_PROVIDER**

> | {{DATABASE_PROVIDER}} | Cuentas y operaciones | {{DATABASE_REGION}} |

**DATABASE_REGION**

> | {{DATABASE_PROVIDER}} | Cuentas y operaciones | {{DATABASE_REGION}} |

**CLOUDINARY_ENTITY**

> | {{CLOUDINARY_ENTITY}} | Imágenes autorizadas | {{CLOUDINARY_REGION}} |

**CLOUDINARY_REGION**

> | {{CLOUDINARY_ENTITY}} | Imágenes autorizadas | {{CLOUDINARY_REGION}} |

**PRIVATE_STORAGE_PROVIDER**

> | {{PRIVATE_STORAGE_PROVIDER}} | Documentos de acceso restringido | {{PRIVATE_STORAGE_REGION}} |

**PRIVATE_STORAGE_REGION**

> | {{PRIVATE_STORAGE_PROVIDER}} | Documentos de acceso restringido | {{PRIVATE_STORAGE_REGION}} |

**RESEND_ENTITY**

> | {{RESEND_ENTITY}} | Correos transaccionales | {{RESEND_REGION}} |

**RESEND_REGION**

> | {{RESEND_ENTITY}} | Correos transaccionales | {{RESEND_REGION}} |

**AUTH_PROVIDER**

> | {{AUTH_PROVIDER}} | Identificación para autenticación | {{AUTH_REGION}} |

**AUTH_REGION**

> | {{AUTH_PROVIDER}} | Identificación para autenticación | {{AUTH_REGION}} |

**MAP_PROVIDER**

> | {{MAP_PROVIDER}} | Consultas geográficas | {{MAP_REGION}} |

**MAP_REGION**

> | {{MAP_PROVIDER}} | Consultas geográficas | {{MAP_REGION}} |

**PAYMENT_REGION**

> | {{PAYMENT_PROVIDER}} | Operaciones de pago y liquidación | {{PAYMENT_REGION}} |

**SIGNATURE_PROVIDER**

> | {{SIGNATURE_PROVIDER}} | Documentos y evidencias de aceptación | {{SIGNATURE_REGION}} |

**SIGNATURE_REGION**

> | {{SIGNATURE_PROVIDER}} | Documentos y evidencias de aceptación | {{SIGNATURE_REGION}} |

**OTHER_PROCESSORS**

> | {{OTHER_PROCESSORS}} | {{OTHER_PROCESSOR_PURPOSES}} | {{OTHER_PROCESSOR_REGIONS}} |

**OTHER_PROCESSOR_PURPOSES**

> | {{OTHER_PROCESSORS}} | {{OTHER_PROCESSOR_PURPOSES}} | {{OTHER_PROCESSOR_REGIONS}} |

**OTHER_PROCESSOR_REGIONS**

> | {{OTHER_PROCESSORS}} | {{OTHER_PROCESSOR_PURPOSES}} | {{OTHER_PROCESSOR_REGIONS}} |

**TRANSFER_DETAILS**

> Las garantías de transferencia y datos de los destinatarios se detallan en {{TRANSFER_DETAILS}}. Solo se incluirán servicios activos. No se solicita el número completo de tarjeta ni el código de seguridad en formularios propios de Viveaca; los datos de tarjeta se introducen en el entorno habilitado por el proveedor de pagos.

**DATA_BANK_REGISTRATIONS**

> Bancos administrados e inscritos: {{DATA_BANK_REGISTRATIONS}}.

**RETENTION_ACCOUNT**

> | Cuenta y perfil | {{RETENTION_ACCOUNT}} |

**RETENTION_VERIFICATION**

> | Documentos de verificación | {{RETENTION_VERIFICATION}} |

**RETENTION_MESSAGES**

> | Mensajes y solicitudes | {{RETENTION_MESSAGES}} |

**RETENTION_CONTRACTS_PAYMENTS**

> | Reservas, contratos y pagos | {{RETENTION_CONTRACTS_PAYMENTS}} |

**RETENTION_COMPLAINTS**

> | Reclamos y derechos | {{RETENTION_COMPLAINTS}} |

**RETENTION_LOGS_CONSENTS**

> | Registros técnicos y consentimientos | {{RETENTION_LOGS_CONSENTS}} |

**PRIVACY_REQUEST_CHANNEL**

> Puedes solicitar información, acceso, rectificación, cancelación, oposición y demás derechos reconocidos, así como retirar el consentimiento cuando corresponda, mediante {{PRIVACY_REQUEST_CHANNEL}}. Indica tu solicitud y los datos necesarios para identificarte de manera proporcional. Atenderemos los plazos legales; podrás acudir a la ANPD si corresponde. El cierre de cuenta no elimina obligaciones…

**SECURITY_MEASURES_SUMMARY**

> Aplicamos las medidas de protección efectivamente descritas en {{SECURITY_MEASURES_SUMMARY}}. Los incidentes se gestionan conforme a la normativa y se notifican cuando corresponda. La política de edad y representación es {{MINIMUM_AGE_POLICY}}. No se utilizan selfies ni biometría para verificar identidad.

### Pagos, garantías y liquidaciones — `/legal/payments`

**PAYMENT_PROVIDER** · también en Términos y condiciones, Política de privacidad

> El desglose previo identifica la renta, garantía, comisión de Viveaca, gastos y tributos aplicables, destinatarios y medios de pago. Las operaciones se procesarán mediante {{PAYMENT_PROVIDER}} conforme a las Condiciones de Pagos. No se efectuarán cobros recurrentes sin autorización. No se ofrece custodia de fondos, seguro ni garantía financiera por el mero uso de la plataforma; cualquier servicio …

**PAYMENT_METHODS**

> Los medios habilitados son {{PAYMENT_METHODS}}. Una operación pendiente no equivale a pago confirmado. Los datos de tarjeta se introducen en el entorno del proveedor autorizado. Si aparece un error, verifica el estado antes de repetir el pago.

**FUNDS_FLOW_DESCRIPTION**

> El recorrido de fondos y el proveedor responsable son {{FUNDS_FLOW_DESCRIPTION}}. Los plazos, deducciones autorizadas, condiciones de liberación y eventos que pueden afectar una liquidación son {{SETTLEMENT_POLICY}}. Los Partners podrán consultar las operaciones y sus referencias. No se retendrán o compensarán importes sin fundamento y condiciones informadas.

**SETTLEMENT_POLICY** · también en Preguntas frecuentes

> El recorrido de fondos y el proveedor responsable son {{FUNDS_FLOW_DESCRIPTION}}. Los plazos, deducciones autorizadas, condiciones de liberación y eventos que pueden afectar una liquidación son {{SETTLEMENT_POLICY}}. Los Partners podrán consultar las operaciones y sus referencias. No se retendrán o compensarán importes sin fundamento y condiciones informadas.

**DEPOSIT_HANDLING_POLICY**

> El importe, destinatario, responsable de conservación, condiciones de devolución y posibles deducciones se indicarán en el contrato: {{DEPOSIT_HANDLING_POLICY}}. El registro de un depósito no significa que Viveaca lo custodie. Cualquier custodia, segregación o servicio de garantía deberá contar con base jurídica, proveedor y condiciones expresas antes de habilitarse.

**REFUND_REQUEST_CHANNEL** · también en Cancelaciones y reembolsos

> Reporta cobros duplicados, no reconocidos, errores o servicios no prestados mediante {{REFUND_REQUEST_CHANNEL}}. Revisaremos las evidencias y coordinaremos las acciones correspondientes con el proveedor. Consulta nuestra Política de Cancelaciones y Reembolsos. Los procedimientos del proveedor no limitan los derechos del consumidor.

### Cancelaciones y reembolsos — `/legal/refunds`

**REFUND_REQUEST_CHANNEL** · también en Pagos, garantías y liquidaciones

> Reporta cobros duplicados, no reconocidos, errores o servicios no prestados mediante {{REFUND_REQUEST_CHANNEL}}. Revisaremos las evidencias y coordinaremos las acciones correspondientes con el proveedor. Consulta nuestra Política de Cancelaciones y Reembolsos. Los procedimientos del proveedor no limitan los derechos del consumidor.

**REFUND_BEFORE_CONFIRMATION**

> | Cancelación por estudiante antes de confirmación | {{REFUND_BEFORE_CONFIRMATION}} |

**REFUND_TENANT_BEFORE_MOVE_IN**

> | Cancelación por estudiante tras confirmación y antes de ingreso | {{REFUND_TENANT_BEFORE_MOVE_IN}} |

**REFUND_PARTNER_CANCELLATION**

> | Cancelación atribuible al Partner o falta de disponibilidad | {{REFUND_PARTNER_CANCELLATION}} |

**REFUND_MATERIAL_MISMATCH**

> | Diferencia sustancial entre anuncio y habitación | {{REFUND_MATERIAL_MISMATCH}} |

**REFUND_EXCEPTION_POLICY**

> | Fuerza mayor o situación justificada | {{REFUND_EXCEPTION_POLICY}} |

**LEASE_TERMINATION_POLICY**

> Una cancelación de reserva no equivale automáticamente a resolver un contrato ya celebrado. La finalización anticipada, entrega, restitución de garantía, deducciones justificadas y rentas pendientes se rigen por el contrato y la legislación. El procedimiento aplicable es {{LEASE_TERMINATION_POLICY}}. No se retendrá dinero sin causa y sustento conforme a las condiciones aplicables.

**AD_REFUND_BEFORE_START**

> Antes de activarse: {{AD_REFUND_BEFORE_START}}. Tras activarse: {{AD_REFUND_AFTER_START}}. Por habitación no disponible: {{AD_UNAVAILABLE_ROOM_POLICY}}. Si Viveaca no presta el servicio contratado, se ofrecerá la solución o devolución que corresponda.

**AD_REFUND_AFTER_START**

> Antes de activarse: {{AD_REFUND_BEFORE_START}}. Tras activarse: {{AD_REFUND_AFTER_START}}. Por habitación no disponible: {{AD_UNAVAILABLE_ROOM_POLICY}}. Si Viveaca no presta el servicio contratado, se ofrecerá la solución o devolución que corresponda.

**AD_UNAVAILABLE_ROOM_POLICY** · también en Publicidad

> Antes de activarse: {{AD_REFUND_BEFORE_START}}. Tras activarse: {{AD_REFUND_AFTER_START}}. Por habitación no disponible: {{AD_UNAVAILABLE_ROOM_POLICY}}. Si Viveaca no presta el servicio contratado, se ofrecerá la solución o devolución que corresponda.

**REFUND_METHOD**

> Los importes aprobados se devolverán mediante {{REFUND_METHOD}} dentro de {{REFUND_TIMEFRAME}}, diferenciando el tiempo de gestión de Viveaca y el tiempo del proveedor financiero. Informaremos el desglose de renta, garantía, comisiones e impuestos y el responsable de cada devolución. Puedes acudir al Libro de Reclamaciones.

**REFUND_TIMEFRAME**

> Los importes aprobados se devolverán mediante {{REFUND_METHOD}} dentro de {{REFUND_TIMEFRAME}}, diferenciando el tiempo de gestión de Viveaca y el tiempo del proveedor financiero. Informaremos el desglose de renta, garantía, comisiones e impuestos y el responsable de cada devolución. Puedes acudir al Libro de Reclamaciones.

### Reservas — `/legal/reservations`

**BOOKING_CONFIRMATION_RULES**

> Antes de confirmar, podrás revisar inmueble, partes, fechas, renta, garantía, gastos, comisión, requisitos de confirmación y cancelación. La reserva se considera confirmada cuando se cumplen {{BOOKING_CONFIRMATION_RULES}}. La disponibilidad se bloqueará según {{HOLD_POLICY}}. Si no se completa el proceso, se aplicarán las reglas de expiración informadas.

**HOLD_POLICY**

> Antes de confirmar, podrás revisar inmueble, partes, fechas, renta, garantía, gastos, comisión, requisitos de confirmación y cancelación. La reserva se considera confirmada cuando se cumplen {{BOOKING_CONFIRMATION_RULES}}. La disponibilidad se bloqueará según {{HOLD_POLICY}}. Si no se completa el proceso, se aplicarán las reglas de expiración informadas.

**SIGNATURE_METHOD**

> Viveaca facilita la formalización y gestión digital conforme al alcance del servicio contratado. La aceptación requiere conocer el texto íntegro y manifestar conformidad mediante {{SIGNATURE_METHOD}}. Cada parte podrá consultar y conservar la versión aceptada. Una aceptación electrónica no se presentará como firma digital certificada salvo que cumpla los requisitos correspondientes.

### Publicidad — `/legal/advertising`

**AD_UNAVAILABLE_ROOM_POLICY** · también en Cancelaciones y reembolsos

> Antes de activarse: {{AD_REFUND_BEFORE_START}}. Tras activarse: {{AD_REFUND_AFTER_START}}. Por habitación no disponible: {{AD_UNAVAILABLE_ROOM_POLICY}}. Si Viveaca no presta el servicio contratado, se ofrecerá la solución o devolución que corresponda.

**AD_PLANS**

> Antes de pagar se informa el precio total, impuestos aplicables, duración, inicio, fin, espacios de exposición, requisitos, reglas de distribución, renovación y cancelación. Planes vigentes: {{AD_PLANS}}.

**AD_RANKING_RULES**

> Los espacios se distribuyen según {{AD_RANKING_RULES}}. Identificamos las publicaciones como Patrocinado. La publicidad no implica revisión favorable ni descuento en el alquiler.

**AD_RENEWAL_POLICY**

> Solo son elegibles las habitaciones que cumplen los requisitos de publicación y disponibilidad. Si dejan de cumplirlos, se aplica {{AD_UNAVAILABLE_ROOM_POLICY}}. Los beneficios terminan al finalizar la vigencia. La renovación, si existe, será {{AD_RENEWAL_POLICY}}; no se cobrarán importes recurrentes sin autorización.

### Contacto — `/contact`

**SUPPORT_EMAIL** · también en Términos y condiciones

> Viveaca es una plataforma de alojamiento universitario operada por {{LEGAL_NAME}}, RUC {{RUC}}, con domicilio en {{LEGAL_ADDRESS}} y contacto {{SUPPORT_EMAIL}}. Facilita la búsqueda, publicación, comunicación, solicitudes, reservas y gestión de alquileres de habitaciones cercanas a universidades. También ofrece herramientas de contratación, pagos y publicidad cuando estén habilitadas bajo sus cond…

**SECURITY_CONTACT** · también en Términos y condiciones

> La página pública muestra información general, cobertura y publicaciones patrocinadas. El catálogo completo y las operaciones privadas requieren una cuenta. El registro está sujeto a {{MINIMUM_AGE_POLICY}}. Para contratar, el usuario debe contar con capacidad legal o representación suficiente. Proporciona información auténtica, actualízala y protege tus credenciales. Comunica accesos indebidos a {…

**PRIVACY_EMAIL** · también en Política de privacidad

> {{LEGAL_NAME}}, RUC {{RUC}}, domicilio {{LEGAL_ADDRESS}}, es responsable de los tratamientos de Viveaca que se describen aquí. Contacto de privacidad: {{PRIVACY_EMAIL}}. La política se rige por la Ley 29733 y su reglamento.

**SUPPORT_HOURS**

> - Horario de atención humana: {{SUPPORT_HOURS}}

**OTHER_SUPPORT_CHANNELS**

> - Otros canales habilitados: {{OTHER_SUPPORT_CHANNELS}}

### Preguntas frecuentes — `/faq`

**SETTLEMENT_POLICY** · también en Pagos, garantías y liquidaciones

> El recorrido de fondos y el proveedor responsable son {{FUNDS_FLOW_DESCRIPTION}}. Los plazos, deducciones autorizadas, condiciones de liberación y eventos que pueden afectar una liquidación son {{SETTLEMENT_POLICY}}. Los Partners podrán consultar las operaciones y sus referencias. No se retendrán o compensarán importes sin fundamento y condiciones informadas.

**COVERAGE_DESCRIPTION**

> **¿Dónde está disponible?** Consulta las universidades, campus y zonas con cobertura en nuestra portada: {{COVERAGE_DESCRIPTION}}.

**STUDENT_FREE_ACCESS_POLICY**

> **¿Cuánto cuesta?** La búsqueda y registro se rigen por {{STUDENT_FREE_ACCESS_POLICY}}. Antes de contratar un servicio de pago verás su importe total.

### Libro de reclamaciones — `/complaints`

**LEGAL_NAME** · también en Términos y condiciones, Política de privacidad

> Viveaca es una plataforma de alojamiento universitario operada por {{LEGAL_NAME}}, RUC {{RUC}}, con domicilio en {{LEGAL_ADDRESS}} y contacto {{SUPPORT_EMAIL}}. Facilita la búsqueda, publicación, comunicación, solicitudes, reservas y gestión de alquileres de habitaciones cercanas a universidades. También ofrece herramientas de contratación, pagos y publicidad cuando estén habilitadas bajo sus cond…

**RUC** · también en Términos y condiciones, Política de privacidad

> Viveaca es una plataforma de alojamiento universitario operada por {{LEGAL_NAME}}, RUC {{RUC}}, con domicilio en {{LEGAL_ADDRESS}} y contacto {{SUPPORT_EMAIL}}. Facilita la búsqueda, publicación, comunicación, solicitudes, reservas y gestión de alquileres de habitaciones cercanas a universidades. También ofrece herramientas de contratación, pagos y publicidad cuando estén habilitadas bajo sus cond…

**LEGAL_ADDRESS** · también en Términos y condiciones, Política de privacidad

> Viveaca es una plataforma de alojamiento universitario operada por {{LEGAL_NAME}}, RUC {{RUC}}, con domicilio en {{LEGAL_ADDRESS}} y contacto {{SUPPORT_EMAIL}}. Facilita la búsqueda, publicación, comunicación, solicitudes, reservas y gestión de alquileres de habitaciones cercanas a universidades. También ofrece herramientas de contratación, pagos y publicidad cuando estén habilitadas bajo sus cond…

