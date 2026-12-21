# إدارة المتجر وأمان الحسابات — Nabda Store

هذا الدليل يشرح الميزات الإدارية واستعادة كلمة المرور، مع توضيح ما يلزم لتفعيلها على الاستضافة.

## 1. الأسعار بالدولار

- تخزن أعمدة الأموال في PostgreSQL بالدولار من نوع `DECIMAL(12,2)`.
- مثال: سعر عطر بقيمة 185 دولاراً يحفظ `185.00`، وليس `18500`.
- الهجرة `20261209090000_usd_admin_roles_password_reset` تحوّل البيانات التاريخية المخزنة بالسنت إلى الدولار بالقسمة على 100.
- الحساب داخل `lib/cart.js` يحول القيمة مؤقتاً إلى سنت صحيح لضمان دقة الجمع ثم يعيدها إلى الدولار؛ التخزين يظل بالدولار.

## 2. تطبيق الهجرة

خذ نسخة احتياطية أو أنشئ Restore Point في Neon أولاً، ثم:

```bash
npm run db:deploy
npx prisma generate
```

لا تستخدم `npm run db:reset` على قاعدة بيانات حقيقية تحتوي على بيانات مهمة.

## 3. إنشاء مالك المتجر أولاً

1. أنشئ حساباً عادياً في `/account` بالبريد الذي تملكه.
2. أضف البريد نفسه إلى `.env.local`:

   ```env
   STORE_OWNER_EMAIL=owner@nabda.test  # استخدم البريد الفعلي نفسه إن لم تكن في وضع العرض
   ```

3. نفّذ:

   ```bash
   npm run owner:promote
   ```

4. أعد تسجيل الدخول، ثم افتح `/admin`.

كل تسجيل جديد يحصل تلقائياً على `CUSTOMER`. الحساب الذي تسجله أولاً بالبريد المحدد في `STORE_OWNER_EMAIL` يُرقّى إلى مالك المتجر بأمر التأسيس؛ بعد ذلك أنشئ حساب مدير المتجر (مثل `store.manager@nabda.test` في وضع العرض) وعيّنه إلى `ADMIN`. في المتجر الفعلي استخدم بريداً حقيقياً لكل موظف.

## 4. أقسام لوحة التحكم

### Overview

مؤشرات المبيعات والطلبات والمنتجات والعملاء ومخزون المنتجات المنخفض.

### Products

إضافة المنتج وتعديله وحذف المنتجات التي لا ترتبط بسجل طلبات. إذا دخل المنتج في تاريخ الطلبات، لا يُحذف؛ يمكن ضبط مخزونه على صفر لإيقاف بيعه مع الاحتفاظ بسجل المبيعات.

سعر المنتج بالدولار مثل `89.00`. كتالوج العرض يضع نطاقاً إرشادياً قدره 15–500 دولار للعطور و50–5,000 دولار للساعات لمنع إدخال قيمة خاطئة بمضاعفات 100؛ غيّر النطاق في `lib/product-pricing.js` إذا تغيّر تموضع العلامة التجارية. اختر صورة المنتج مباشرة من جهازك. يقبل النموذج صيغ الصور الثابتة المدعومة من Sharp، ويرفض الصور المتحركة ومتعددة الإطارات في المتصفح والخادم، ثم يحول الصورة المقبولة إلى WebP ويحفظها في Vercel Blob. المواصفات تحفظ في حقل JSON:

**ساعة:**

```json
{
  "caseMm": 38,
  "strap": "Brown leather",
  "movement": "Automatic",
  "waterResistance": "50 m"
}
```

**عطر:**

```json
{
  "size": "100 ml",
  "family": "Woody",
  "notes": {
    "top": ["Bergamot"],
    "heart": ["Rose"],
    "base": ["Oud", "Amber"]
  }
}
```

### Orders

- تسجيل استلام النقد لطلب الدفع عند الاستلام (مع نافذة تأكيد قبل الإجراء).
- شحن الطلبات التي تم تأكيد دفعها.
- إلغاء الطلبات المعلقة المؤهلة وإرجاع وحدات المخزون (مع نافذة تأكيد).
- لا توجد عملية رد أموال آلية في هذه النسخة.
- لا يسمح النظام للمدير بوضع دفع البطاقة على PAID يدوياً؛ إشعار الدفع الموقّع والتحقق من Authorize.Net هما المصدر المعتمد.

### Accounts & team permissions

- لا يمكن التسجيل العام إلا بدور `CUSTOMER`.
- مالك المتجر وحده يغيّر الأدوار الأساسية للحسابات ويعيّن `ADMIN` (مدير المتجر) أو أدوار الأقسام.
- مدير المتجر يستطيع منح أو سحب صلاحية إضافة المنتجات وتعديلها لمدير المبيعات أو موظف المبيعات، دون تغيير دورهما الأساسي. التفويض لا يسمح بحذف المنتجات أو إدارة الأدوار.
- يحتفظ النظام بسجل مستقل لتغييرات الأدوار الأساسية وتفويض تحرير الكتالوج.
- اسم العرض هو الاسم الكامل للموظف، والبريد الإلكتروني هو معرّف تسجيل الدخول؛ لا يوجد حقل منفصل لاسم مستخدم في نموذج التسجيل الحالي.

## 5. استعادة كلمة المرور

صفحة الدخول `/account` تحتوي رابط `Forgot your password?`.

التدفق:

1. يدخل المستخدم البريد.
2. تعاد رسالة عامة سواء كان البريد مسجلاً أم لا.
3. ينشأ رمز عشوائي بطول 256 بت.
4. تحفظ SHA-256 للرمز فقط في جدول `PasswordResetToken`.
5. يرسل رابط ينتهي خلال 30 دقيقة ويستخدم مرة واحدة.
6. عند نجاح التغيير، تُحذف كل جلسات المستخدم وتصبح جميع الجلسات السابقة غير صالحة.

في التطوير المحلي فقط، عند عدم ضبط مزود البريد، يطبع الرابط في Terminal. لا يعتمد على هذا السلوك في الإنتاج.

## 6. تفعيل البريد عبر Resend

أنشئ مفتاح API في Resend، وتحقق من نطاق الإرسال، ثم ضع في `.env.local`:

```env
RESEND_API_KEY=re_...
MAIL_FROM="Nabda Store <no-reply@your-verified-domain.com>"
APP_URL=https://your-real-domain.com
```

في Vercel أضف القيم في Environment Variables ثم أعد النشر.

اختبر:
- وصول البريد إلى Inbox.
- الرابط الصحيح على النطاق المنشور.
- انتهاء الرابط بعد 30 دقيقة.
- عدم قبول الرمز بعد استخدامه مرة واحدة.
- تسجيل خروج كل الجلسات القديمة بعد تغيير كلمة المرور.

## 7. ضوابط أمنية

- تظل مفاتيح الدفع ومفتاح Resend داخل متغيرات السيرفر فقط.
- لا تستخدم `NEXT_PUBLIC_` لأي سر.
- لا ترفع `.env` أو `.env.local` إلى Git.
- لا ترسل ملفات البيئة أو مفاتيح API أو رموز الاستعادة عبر الصور أو المحادثات.
- استخدم MFA لحساب المدير عند توفرها في مزود المصادقة/الاستضافة.
- أضف rate limiting على مستوى الحافة أو مزود الاستضافة قبل إطلاق حسابات عامة على نطاق واسع.

---

# English summary

- All money columns use `DECIMAL(12,2)` in USD; the migration converts legacy cents to dollars.
- The admin dashboard includes overview, product and order operations, customer accounts, and job-based staff permissions.
- Every admin page and Server Action checks a named permission server-side; roles are based on store jobs (store manager, sales manager, sales associate, inventory manager and customer service).
- All public registrations receive `CUSTOMER`. In the portfolio demo, register `owner@nabda.test`, set `STORE_OWNER_EMAIL` to that same address, and run `npm run owner:promote`. The owner assigns every other staff role from the dashboard.
- Password reset uses a random one-time token, stores only its SHA-256 hash, expires after 30 minutes, and revokes all sessions after success.
- Production email requires a verified Resend sender domain, `RESEND_API_KEY`, `MAIL_FROM` and a public HTTPS `APP_URL`.
- Do not claim production readiness until email, webhook, security, backups, merchant eligibility and real-store policies have all been configured and tested.


## Demo identities

For portfolio testing, use the reserved `@nabda.test` address pattern. Example identities and the exact owner bootstrap sequence are documented in `docs/DEMO_ACCOUNTS_AR.md`. These addresses cannot receive email; use real mailboxes when the project is transferred to a buyer.
