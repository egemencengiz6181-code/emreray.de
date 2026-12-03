// Legal pages (Impressum / Datenschutz). The German version is the legally
// binding one. All texts are TEMPLATES – have them checked by a lawyer and
// replace the placeholder company data in content.mjs before going live.

export function imprint(lang, c, privacyUrl) {
  const g = c.germany;
  const address = `<p><strong>${c.legalName}</strong><br>${g.street}<br>${g.city}<br>Deutschland</p>`;
  if (lang === 'de') return `
    <h2>Angaben gemäß § 5 DDG</h2>
    ${address}
    <h2>Vertreten durch</h2><p>Geschäftsführung: ${g.managingDirector}</p>
    <h2>Kontakt</h2><p>Telefon: ${g.phone}<br>E-Mail: <a href="mailto:${g.email}">${g.email}</a></p>
    <h2>Registereintrag</h2><p>Eintragung im Handelsregister<br>Registergericht und Registernummer: ${g.register}</p>
    <h2>Umsatzsteuer-ID</h2><p>Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG: ${g.vatId}</p>
    <h2>Gesellschafter</h2><p>E-RAIL ist ein Tochterunternehmen der Emreray A.Ş., Ankara, Türkei.</p>
    <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2><p>${g.managingDirector}, Anschrift wie oben</p>
    <h2>EU-Streitschlichtung</h2><p>Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
    <h2>Haftung für Inhalte und Links</h2><p>Die Inhalte dieser Website wurden mit größter Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte können wir jedoch keine Gewähr übernehmen. Für Inhalte verlinkter externer Seiten sind ausschließlich deren Betreiber verantwortlich.</p>
    <h2>Bildnachweis</h2><p>Projektfotos: Emreray A.Ş.</p>`;
  if (lang === 'en') return `
    <p class="legal-note">The German version of this imprint (Impressum) is legally binding.</p>
    <h2>Information pursuant to § 5 DDG (German Digital Services Act)</h2>
    ${address.replace('Deutschland', 'Germany')}
    <h2>Represented by</h2><p>Managing director: ${g.managingDirector}</p>
    <h2>Contact</h2><p>Phone: ${g.phone}<br>Email: <a href="mailto:${g.email}">${g.email}</a></p>
    <h2>Commercial register</h2><p>${g.register}</p>
    <h2>VAT ID</h2><p>${g.vatId}</p>
    <h2>Shareholder</h2><p>E-RAIL is a subsidiary of Emreray A.Ş., Ankara, Türkiye.</p>
    <h2>Image credits</h2><p>Project photos: Emreray A.Ş.</p>`;
  return `
    <p class="legal-note">Bu künyenin Almanca versiyonu (Impressum) hukuken bağlayıcıdır.</p>
    <h2>Alman Dijital Hizmetler Kanunu (DDG) § 5 uyarınca bilgiler</h2>
    ${address.replace('Deutschland', 'Almanya')}
    <h2>Temsil</h2><p>Genel Müdür: ${g.managingDirector}</p>
    <h2>İletişim</h2><p>Telefon: ${g.phone}<br>E-posta: <a href="mailto:${g.email}">${g.email}</a></p>
    <h2>Ticaret sicili</h2><p>${g.register}</p>
    <h2>KDV numarası</h2><p>${g.vatId}</p>
    <h2>Ortaklık</h2><p>E-RAIL, Emreray A.Ş.’nin (Ankara, Türkiye) iştirakidir.</p>
    <h2>Görseller</h2><p>Proje fotoğrafları: Emreray A.Ş.</p>`;
}

export function privacy(lang, c) {
  const g = c.germany;
  const controller = `<p><strong>${c.legalName}</strong><br>${g.street}<br>${g.city}<br>E-Mail: <a href="mailto:${g.email}">${g.email}</a></p>`;
  if (lang === 'de') return `
    <h2>1. Verantwortlicher</h2>${controller}
    <h2>2. Allgemeines</h2><p>Wir verarbeiten personenbezogene Daten nur, soweit dies zur Bereitstellung dieser Website und unserer Leistungen erforderlich ist. Rechtsgrundlagen sind insbesondere Art. 6 Abs. 1 lit. b und f DSGVO.</p>
    <h2>3. Hosting und Server-Logfiles</h2><p>Beim Aufruf dieser Website verarbeitet unser Hosting-Anbieter automatisch technische Daten (z. B. IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, Browsertyp). Diese Daten dienen der sicheren Bereitstellung der Website (Art. 6 Abs. 1 lit. f DSGVO) und werden nach spätestens 14 Tagen gelöscht. [Hosting-Anbieter ergänzen]</p>
    <h2>4. Keine Cookies, kein Tracking</h2><p>Diese Website setzt keine Cookies und verwendet keine Analyse- oder Marketing-Tools. Schriftarten werden lokal von unserem Server geladen; es findet keine Verbindung zu Google Fonts oder anderen Drittanbietern statt.</p>
    <h2>5. Kontaktaufnahme</h2><p>Wenn Sie uns per E-Mail oder über das Kontaktformular kontaktieren, wird Ihre Nachricht über Ihr eigenes E-Mail-Programm an uns gesendet. Wir verarbeiten Ihre Angaben ausschließlich zur Bearbeitung Ihrer Anfrage (Art. 6 Abs. 1 lit. b DSGVO) und löschen sie, sobald sie nicht mehr erforderlich sind und keine gesetzlichen Aufbewahrungspflichten bestehen. Anfragen können zur Bearbeitung an unsere Muttergesellschaft Emreray A.Ş. in der Türkei weitergegeben werden; dies erfolgt auf Grundlage geeigneter Garantien nach Art. 46 DSGVO.</p>
    <h2>6. Externe Links</h2><p>Links zu Google Maps und LinkedIn werden erst beim Anklicken geöffnet. Erst dann gelten die Datenschutzbestimmungen des jeweiligen Anbieters.</p>
    <h2>7. Ihre Rechte</h2><p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit sowie Widerspruch (Art. 15–21 DSGVO). Zudem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren.</p>
    <p class="legal-note">Stand: Dezember 2026</p>`;
  if (lang === 'en') return `
    <p class="legal-note">The German version of this privacy policy is legally binding.</p>
    <h2>1. Controller</h2>${controller.replace('E-Mail', 'Email')}
    <h2>2. Hosting and server log files</h2><p>When you visit this website, our hosting provider automatically processes technical data (e.g. IP address, date and time, page requested, browser type) to deliver the website securely (Art. 6(1)(f) GDPR). The data is deleted after 14 days at the latest.</p>
    <h2>3. No cookies, no tracking</h2><p>This website does not set cookies and does not use analytics or marketing tools. Fonts are served from our own server; no connection is made to Google Fonts or other third parties.</p>
    <h2>4. Contacting us</h2><p>If you contact us by email or via the contact form, your message is sent through your own email application. We use your details only to process your enquiry (Art. 6(1)(b) GDPR). Enquiries may be shared with our parent company Emreray A.Ş. in Türkiye on the basis of appropriate safeguards under Art. 46 GDPR.</p>
    <h2>5. Your rights</h2><p>You have the right to access, rectification, erasure, restriction, data portability and objection (Art. 15–21 GDPR) and may lodge a complaint with a supervisory authority.</p>`;
  return `
    <p class="legal-note">Bu gizlilik politikasının Almanca versiyonu hukuken bağlayıcıdır.</p>
    <h2>1. Veri sorumlusu</h2>${controller.replace('E-Mail', 'E-posta')}
    <h2>2. Barındırma ve sunucu kayıtları</h2><p>Bu siteyi ziyaret ettiğinizde barındırma sağlayıcımız teknik verileri (ör. IP adresi, tarih ve saat, ziyaret edilen sayfa, tarayıcı türü) sitenin güvenli şekilde sunulması amacıyla otomatik olarak işler (GDPR md. 6/1-f). Veriler en geç 14 gün sonra silinir.</p>
    <h2>3. Çerez ve takip yok</h2><p>Bu site çerez kullanmaz, analiz veya pazarlama araçları içermez. Yazı tipleri kendi sunucumuzdan yüklenir; Google Fonts veya başka üçüncü taraflara bağlantı kurulmaz.</p>
    <h2>4. İletişim</h2><p>Bize e-posta veya iletişim formu ile ulaştığınızda mesajınız kendi e-posta uygulamanız üzerinden gönderilir. Bilgileriniz yalnızca talebinizi yanıtlamak için kullanılır (GDPR md. 6/1-b) ve gerektiğinde ana şirketimiz Emreray A.Ş. ile paylaşılabilir.</p>
    <h2>5. Haklarınız</h2><p>Bilgi edinme, düzeltme, silme, işlemeyi kısıtlama, veri taşınabilirliği ve itiraz haklarına (GDPR md. 15–21) sahipsiniz; ayrıca bir denetim makamına şikâyette bulunabilirsiniz.</p>`;
}
