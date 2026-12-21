# خريطة تعلّم React وNext.js داخل Nabda Store

هذا الملف يشرح المفاهيم التي يستخدمها المشروع فعلياً، ويفصلها عن الدوال التي يمكن تعلمها لاحقاً. أسماء الدوال تبقى بالإنجليزية، ويضاف بجانبها نطق تقريبي بالعربية.

> ملاحظة دقيقة: `useReducer` و`useOptimistic` و`useDeferredValue` غير مستخدمة حالياً في المشروع. لا تنسبها إلى `CartProvider`؛ السلة تستخدم `useState` مع `useContext` و`useCallback` و`useEffect`.

## 1. React Hooks المستخدمة فعلياً

| الدالة / Hook | النطق بالعربية | مثال من المشروع | ماذا تفعل؟ |
|---|---|---|---|
| `useState` | يوز ستيت | `components/home/ProductTabs.jsx`, `components/cart/CartProvider.jsx` | تحتفظ بحالة داخل المكوّن؛ تغييرها يطلب إعادة التصيير. |
| `useEffect` | يوز إفكت | `components/cart/CartProvider.jsx`, `components/ScrollPulse.jsx` | تنفذ أثراً جانبياً بعد التصيير، مثل جلب بيانات أو الاشتراك في حدث، ويعيد الـ cleanup إلغاء الاشتراك. |
| `useCallback` | يوز كولباك | `components/cart/CartProvider.jsx` | تحفظ مرجع الدالة بين التصييرات ما دامت الاعتماديات لم تتغير. لا تجعل الدالة أسرع تلقائياً. |
| `useContext` | يوز كونتكست | `components/cart/CartProvider.jsx` | تقرأ قيمة مشتركة من Context دون تمريرها عبر كل مستوى من Props. |
| `useRef` | يوز ريف | `components/header/SearchBox.jsx`, `components/ScrollPulse.jsx` | تحتفظ بقيمة لا تسبب إعادة تصيير عند تغييرها، وتستخدم للوصول إلى DOM أو قيمة مستمرة. |
| `useMemo` | يوز ميمو | `components/header/SearchBox.jsx` | تحفظ نتيجة حساب مشتق بين التصييرات ما دامت الاعتماديات ثابتة. استخدمها عند وجود سبب، لا لكل عملية صغيرة. |
| `useId` | يوز آي دي | `components/header/SearchBox.jsx` | تنشئ معرّفاً ثابتاً مناسباً لربط عناصر الواجهة وتسميات الوصول. |
| `useTransition` | يوز ترانزيشن | `components/cart/AddToCart.jsx`, `components/cart/CartView.jsx` | تميز تحديثات واجهة غير عاجلة وتوفر حالة `isPending` أثناءها. |
| `useActionState` | يوز أكشن ستيت | `components/checkout/CheckoutForm.jsx`, `components/admin/ProductForm.jsx` | تربط React Server Action بحالة النتيجة وحالة الإرسال المعلّق. |

### Custom Hook / الخطاف المخصص

| الدالة | النطق | مكانها | وظيفتها |
|---|---|---|---|
| `useCart` | يوز كارت | `components/cart/CartProvider.jsx` | واجهة مخصصة لقراءة السلة وتعديلها من أي مكوّن داخل `CartProvider`. وهي تستعمل داخلياً `useContext`. |

## 2. React Hooks موجودة في React 19 لكنها غير مستخدمة حالياً

| الدالة | النطق بالعربية | متى تكون مفيدة؟ | لماذا لم نضفها الآن؟ |
|---|---|---|---|
| `useReducer` | يوز ريديوسر | عندما تكون الحالة مركبة ولها أنواع إجراءات واضحة مثل ADD/REMOVE/SET_QUANTITY. | إدارة السلة الحالية بسيطة بما يكفي مع `useState` وعمليات الخادم؛ لا نضيف تعقيداً بلا حاجة. |
| `useOptimistic` | يوز أوبتيميستك | لإظهار نتيجة متوقعة فوراً قبل أن ينتهي الخادم من الحفظ، مثل تغيير الكمية بتفاؤل. | يجب أولاً تصميم التراجع عند فشل الخادم، وليس مجرد تغيير بصري. |
| `useDeferredValue` | يوز ديفرد فاليو | تأجيل تحديث قائمة بحث ثقيلة حتى لا تتباطأ الكتابة. | بحث المتجر الحالي صغير ولا يحتاج هذا التحسين بعد. |
| `use` | يوز | قراءة Promise أو Context في مواضع React التي تدعم ذلك. | نمط الجلب الحالي يعتمد Server Components و`async/await`؛ لا حاجة لاستبداله. |
| `useSyncExternalStore` | يوز سينك إكسترنل ستور | ربط React بمخزن خارجي له اشتراكات مستقلة. | لا يوجد مخزن خارجي في التطبيق حالياً. |

## 3. مفاهيم Next.js المستخدمة فعلياً

| المفهوم / API | النطق التقريبي | مثال | الاستخدام |
|---|---|---|---|
| App Router | آب راوتر | `app/` | تنظيم المسارات حسب المجلدات والملفات. |
| `page.jsx` | بيج | `app/(store)/shop/page.jsx` | صفحة تمثل مساراً. |
| `layout.jsx` | لاي آوت | `app/(store)/layout.jsx`, `app/(admin)/admin/layout.jsx` | واجهة مشتركة تحيط بالصفحات التابعة. |
| Route Groups | راوت غروبس | `(store)`, `(admin)` | تنظيم الصفحات ضمن مجموعات دون إدخال اسم المجموعة في الرابط. |
| Server Components | سيرفر كومبوننتس | صفحات المتجر ولوحة الإدارة | تعمل افتراضياً على الخادم وتستطيع قراءة البيانات السرية دون إرسالها للمتصفح. |
| `"use client"` | يوز كلاينت | `components/cart/CartProvider.jsx` | يجعل الملف ومكوّناته التابعة Client Components عند الحاجة إلى Hooks أو أحداث المتصفح. |
| `generateStaticParams` | جينيريت ستاتيك بارامز | صفحات المنتجات والمقالات والمساعدة الديناميكية | تحدد القيم التي يمكن توليد صفحاتها مسبقاً. |
| `generateMetadata` | جينيريت ميتاداتا | صفحات المنتجات والمقالات | توليد عنوان ووصف الصفحة اعتماداً على بياناتها. |
| `notFound()` | نوت فاوند | صفحات المنتج والمقال والطلب | تنهي تنفيذ المسار وتعرض صفحة 404. |
| `redirect()` | ريدايركت | `server/actions/orders.js`, `server/services/admin-access.js` | تنقل المستخدم من الخادم إلى مسار آخر؛ ترمي إشارة خاصة يلتقطها Next. |
| `revalidatePath()` | ري فاليديت باث | Server Actions | تبطل كاش مسار بعد تعديل المنتج أو الطلب كي تظهر البيانات الجديدة. |
| `cookies()` | كوكيز | `server/queries/auth.js`, `server/actions/auth.js` | قراءة/تعديل Cookie الجلسة من الخادم. في Next الحديث نستخدم `await`. |
| `useRouter()` | يوز راوتر | `components/checkout/CheckoutForm.jsx`, `components/pages/AccountForms.jsx` | التنقل برمجياً من Client Component. |
| `usePathname()` | يوز باث نيم | `components/ScrollPulse.jsx`, `components/admin/AdminNav.jsx` | قراءة المسار الحالي لتحديث واجهة التنقل. |
| `next/image` | نكست إيمج | بطاقات المنتجات وصفحات المتجر | صور متجاوبة مع التحسين والتحميل المناسب. |
| `next/link` | نكست لينك | التنقل بين صفحات المتجر | تنقل داخلي دون إعادة تحميل كاملة. |

## 4. React 19 Forms وServer Actions

| المفهوم | النطق | أين | المعنى |
|---|---|---|---|
| Server Action | سيرفر أكشن | `server/actions/` | دالة تعمل على الخادم وتنفذ تغييرات موثوقة مثل إنشاء الطلب أو المنتج. |
| `"use server"` | يوز سيرفر | أعلى ملفات `server/actions/*.js` | يعرّف وظائف الملف على أنها Server Actions. |
| `useActionState` | يوز أكشن ستيت | نماذج الحساب والدفع والإدارة | يربط حالة الإجراء ونتيجته بالنموذج. |
| `FormData` | فورم داتا | Server Actions | يجمع قيم حقول `<form>` عند إرساله. |
| `defaultValue` | ديفولت فاليو | النماذج | قيمة ابتدائية لحقل غير محكوم بالكامل بـ React state. |
| `pending` | بندنغ | نماذج React 19 | يمنع الإرسال المتكرر ويعرض حالة الانتظار. |
| `redirect()` | ريدايركت | `server/actions/orders.js` | بعد إنشاء الطلب ينقل المستخدم إلى الدفع المستضاف أو صفحة النجاح. |

## 5. Prisma وPostgreSQL

| API | النطق | مثال | المعنى |
|---|---|---|---|
| `findMany` | فايند ميني | `server/queries/products.js` | قراءة عدة صفوف. |
| `findUnique` | فايند يونيك | `server/queries/auth.js` | قراءة صف باستخدام حقل فريد. |
| `where` | وير | استعلامات المنتجات والطلبات | شروط التصفية. |
| `select` | سيلكت | استعلامات المستخدمين | جلب أعمدة محددة فقط. |
| `include` | إنكلود | تفاصيل الطلب | جلب العلاقات المرتبطة. |
| `orderBy` | أوردر باي | قوائم المنتجات والطلبات | ترتيب النتائج. |
| `count` | كاونت | إحصاءات الإدارة | عد الصفوف داخل قاعدة البيانات. |
| `aggregate` | أغريغيت | إيرادات لوحة الإدارة | حساب مجموع أو متوسط أو قيمة مجمعة. |
| `create` | كرييت | إنشاء الطلب أو المنتج | إضافة سجل. |
| `upsert` | أبسيرت | `prisma/seed.mjs` | تحديث سجل أو إنشاء سجل عند عدم وجوده. |
| `updateMany` | أبديت ميني | خصم المخزون وتحديث الحالة | تحديث الصفوف المطابقة وإرجاع عدد ما تغيّر. |
| `$transaction` | ترانزاكشن | إنشاء الطلب وتغيير الأدوار | جمع تغييرات متعددة في عملية ذرية؛ تنجح كلها أو تتراجع كلها. |
| `Decimal` | ديسيمال | أعمدة الأسعار والطلبات | نوع مالي دقيق يخزن الدولار حتى منزلتين عشريتين. |

## 6. JavaScript Web APIs ودوال مساعدة

| الدالة / API | النطق | الاستخدام في المشروع |
|---|---|---|
| `Promise.all()` | برومِس أول | تنفيذ استعلامات مستقلة بالتوازي مثل إحصاءات لوحة الإدارة. |
| `map()` | ماب | تحويل صفوف قاعدة البيانات إلى شكل مناسب للواجهة. |
| `filter()` | فلتر | إبقاء العناصر المطابقة لشرط. |
| `reduce()` | ريديوس | جمع الكميات والأسعار. |
| `URLSearchParams` | يو آر إل سيرش بارامز | بناء معاملات رابط البحث أو الدفع. |
| `JSON.parse()` | جيسون بارس | تحويل نص المواصفات إلى كائن. |
| `JSON.stringify()` | جيسون سترينغيفاي | تحويل كائن الإعدادات إلى نص أو JSON. |
| `Intl.NumberFormat` | إنتل نمبر فورمات | عرض الأسعار بصيغة الدولار. |
| `crypto.randomBytes()` | كريبتو راندوم بايتس | إنشاء جلسات ورموز استعادة آمنة. |
| `createHash()` | كرييت هاش | تخزين بصمة رمز الاستعادة بدلاً من الرمز الأصلي. |

## 7. تسلسل دراسة مقترح

1. ابدأ بـ React: `useState`, `useEffect`, `useContext`, `useCallback`, `useActionState`.
2. افهم Server Components مقابل Client Components ولماذا لا نضع مفاتيح الدفع في Client Components.
3. تعلّم App Router و`page`, `layout`, `loading`, `error`, `notFound` و`generateMetadata`.
4. اتبع رحلة طلب واحدة: `CheckoutForm` → `createOrder` → `placeOrder` → إنشاء طلب الدفع عند الاستلام.
5. ادرس الصلاحيات: `getCurrentUser` → `requireAdminPage` → `requireAdminAction`.
6. ادرس استعادة الحساب: `forgotPassword` → token hash → Resend → `resetPassword` → إبطال الجلسات.
7. بعد فهم الأساسيات، جرّب `useReducer` في فرع منفصل كتدريب، وقارنها بنظام السلة الحالي قبل اعتمادها.

## 8. ملفات أساسية للمراجعة

- `components/cart/CartProvider.jsx` — حالة السلة والـ Context.
- `components/header/SearchBox.jsx` — Hooks البحث والتركيز والمعرّفات.
- `components/checkout/CheckoutForm.jsx` — نموذج الدفع و`useActionState`.
- `server/actions/orders.js` — إنشاء الطلب وتوجيه المستخدم.
- `server/services/payments/authorize-net.js` — اتصال الخادم ببوابة الدفع.
- `app/api/webhooks/authorize-net/route.js` — استقبال إشعار الدفع والتحقق من التوقيع.
- `server/services/admin-access.js` — حراسة صلاحيات الإدارة.
- `server/services/password-reset.js` — رموز استعادة الحساب الآمنة.
- `prisma/schema.prisma` — نموذج البيانات والعلاقات.

---

# English note

This map distinguishes APIs actually used in Nabda Store from React 19 hooks that are not currently used. It is intended as a project-based study guide; examples should be read in the referenced source files rather than treated as claims that every listed API is used by every page.
