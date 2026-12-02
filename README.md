# تحدّي ألغاز رمضان

لعبة ألغاز رمضانية للأطفال من 6 إلى 12 سنة، مبنية بـ React وVite وExpress وMongoDB. فيها 30 مرحلة متسلسلة، وكل مرحلة تستعمل صورتها الأصلية للمعاينة ولغز الصور، وبعدها سؤال بأربع إجابات. الإجابة الصحيحة وحدها تفتح المرحلة التالية وتحفظ التقدّم والنقاط.

## هيكل المشروع

```text
client/                 تطبيق React وVite
  src/components/       مكوّنات المراحل والألغاز والأسئلة والتقدّم
  public/img/           نسخ الصور التي يعرضها الموقع
server/                 خادم Express وحفظ التقدّم في MongoDB
  src/controllers/
  src/models/
  src/routes/
shared/levels.json      مصدر الأسئلة والإجابات والصور للمراحل الثلاثين
img/                    الصور الأصلية، محفوظة كما هي
```

## التثبيت والتشغيل

تأكّد من تثبيت Node.js وnpm. من مجلّد المشروع، ثبّت الحزم وانسخ ملف إعدادات الخادم:

```powershell
npm.cmd install
npm.cmd --prefix client install
npm.cmd --prefix server install
Copy-Item server\.env.example server\.env
```

في `server\.env`، اضبط `MONGODB_URI` على عنوان MongoDB المحلي أو عنوان MongoDB Atlas، واضبط `AUTH_TOKEN_SECRET` على سرّ عشوائي لا يقل عن 32 بايت. حافظ على سرّية بيانات الاتصال وملف `.env`. تتطلب اللعبة حسابًا باسم مستعار وكلمة مرور لحفظ التقدّم؛ لا تستخدم اسمك الحقيقي، ولا يُطلب بريد إلكتروني. لا توجد حاليًا طريقة لاستعادة كلمة المرور المنسية. أثناء تركيب اللغز، اضغط «عرض الصورة كاملة» لمعاينة الصورة الأصلية. بعد الإجابة الصحيحة، يبقى السؤال ظاهرًا حتى تضغط «متابعة».

شغّل الواجهة والخادم مع بعض:

```powershell
npm.cmd run dev
```

افتح رابط Vite الذي يظهر في الطرفية (عادةً `http://localhost:5173`). توجّه الواجهة طلبات `/api` إلى خادم Express على المنفذ 5000.

لتشغيل كل جزء وحده:

```powershell
npm.cmd run dev:client
npm.cmd run dev:server
```

## النشر على Render

1. ارفع المشروع إلى مستودع GitHub خاص أو عام.
2. في Render اختر **New > Blueprint**، ثم اربط المستودع الذي يحتوي على `render.yaml`.
3. أضف قيمة `MONGODB_URI` الجديدة من MongoDB Atlas عند طلبها. ينشئ Render سرّ `AUTH_TOKEN_SECRET` تلقائيًا، ويُبنى تطبيق React ويُقدَّم من خادم Express نفسه.
4. اضبط قائمة الوصول إلى الشبكة في Atlas للسماح باتصالات خدمة Render، ثم افتح رابط `onrender.com` الذي يوفّره Render.

يستخدم الإعداد خطة Render المجانية، وقد يتوقف الخادم عند عدم الاستخدام ثم يحتاج لحظات عند أول زيارة لاحقة. لا تضع بيانات MongoDB أو الأسرار في `render.yaml` أو GitHub. راجع [مواصفات Render Blueprint](https://render.com/docs/blueprint-spec) عند الحاجة.

## التحقّق

```powershell
npm.cmd test
npm.cmd --prefix client run lint
npm.cmd --prefix client run build
```

الصور الأصلية موجودة في `img\` بصيغة JFIF، ونسخ مطابقة بامتداد `.jpg` موجودة في `client\public\img\` لضمان أن يرسل خادم الويب نوع JPEG الصحيح للمتصفّح. إذا استبدلت صورة، حدّث النسخة المقابلة في المجلّد الثاني.
