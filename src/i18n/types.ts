export type Lang = 'ar' | 'en';

export type PageRoute =
  | 'home'
  | 'about'
  | 'facilities'
  | 'services'
  | 'personal-training'
  | 'transformations'
  | 'gallery'
  | 'memberships'
  | 'contact'
  | 'admin';

export interface RouteDefinition {
  id: PageRoute;
  slug: string;
  labelAr: string;
  labelEn: string;
  seoTitleAr: string;
  seoTitleEn: string;
  seoDescAr: string;
  seoDescEn: string;
}

export const PUBLIC_ROUTES: RouteDefinition[] = [
  {
    id: 'home',
    slug: '',
    labelAr: 'الرئيسية',
    labelEn: 'Home',
    seoTitleAr: 'VIP GYM UMM SALAL ALI – في آي بي جيم أم صلال علي | قطر',
    seoTitleEn: 'VIP GYM UMM SALAL ALI – Gym in Umm Salal Ali, Qatar',
    seoDescAr:
      'أقوى كل يوم. أفضل في كل شيء. اكتشف VIP GYM UMM SALAL ALI — مبنى رقم 87، شارع 870، المنطقة 71، أم صلال علي، قطر.',
    seoDescEn:
      'Stronger every day. Better in every way. Discover VIP GYM UMM SALAL ALI — Building 87, Street 870, Zone 71, Umm Salal Ali, Qatar.',
  },
  {
    id: 'about',
    slug: 'about',
    labelAr: 'عن النادي',
    labelEn: 'About',
    seoTitleAr: 'عن VIP GYM UMM SALAL ALI – أم صلال علي، قطر',
    seoTitleEn: 'About Us – VIP GYM UMM SALAL ALI',
    seoDescAr:
      'تعرف على فلسفة التدريب ومرافق القوة والكارديو والملاكمة والاستشفاء في VIP GYM أم صلال علي، قطر.',
    seoDescEn:
      'Learn about the training environment, equipment, boxing studio, and recovery amenities at VIP GYM UMM SALAL ALI.',
  },
  {
    id: 'facilities',
    slug: 'facilities',
    labelAr: 'المرافق',
    labelEn: 'Facilities',
    seoTitleAr: 'مرافق النادي – VIP GYM أم صلال علي، قطر',
    seoTitleEn: 'Facilities – VIP GYM UMM SALAL ALI',
    seoDescAr:
      'أجهزة القوة والأوزان الحرة، منطقة الكارديو، مضمار التدريب الوظيفي والكروس فت، ساحة الملاكمة، الساونا، غرفة البخار، الحوض البارد، والمواقف.',
    seoDescEn:
      'Strength machines, free weights, cardio zone, functional turf track, boxing studio, sauna, steam room, cold bath, reception, and parking.',
  },
  {
    id: 'services',
    slug: 'services',
    labelAr: 'الخدمات',
    labelEn: 'Services',
    seoTitleAr: 'خدمات التدريب – VIP GYM أم صلال علي، قطر',
    seoTitleEn: 'Training Services – VIP GYM UMM SALAL ALI',
    seoDescAr:
      'تدريب القوة، الملاكمة، الكيك بوكسينج، الكارديو، التدريب الوظيفي والكروس فت، بناء العضلات، إنقاص الوزن، التدريب الشخصي والاستشفاء.',
    seoDescEn:
      'Strength training, boxing, kickboxing, cardio conditioning, functional CrossFit turf, muscle building, weight loss, personal training, and recovery.',
  },
  {
    id: 'personal-training',
    slug: 'personal-training',
    labelAr: 'التدريب الشخصي',
    labelEn: 'Personal Training',
    seoTitleAr: 'التدريب الشخصي – VIP GYM أم صلال علي، قطر',
    seoTitleEn: 'Personal Training – VIP GYM UMM SALAL ALI',
    seoDescAr:
      'برامج تدريب شخصية بإشراف مدربين متخصصين، من بينهم كوتش جيلبرت (5 صباحاً – 5 مساءً)، في VIP GYM أم صلال علي.',
    seoDescEn:
      'Personalized coaching and strength programs at VIP GYM UMM SALAL ALI, featuring Coach Gilbert (5AM – 5PM) and our boxing & strength team.',
  },
  {
    id: 'transformations',
    slug: 'recovery',
    labelAr: 'الاستشفاء والسبا',
    labelEn: 'Recovery',
    seoTitleAr: 'الساونا وغرفة البخار والحوض البارد – VIP GYM أم صلال علي',
    seoTitleEn: 'Sauna, Steam Room & Cold Bath – VIP GYM UMM SALAL ALI',
    seoDescAr:
      'الانضباط يبني الجسم، والاستشفاء يصنع البطل. اكتشف الساونا وغرفة البخار والحوض البارد في VIP GYM أم صلال علي، قطر.',
    seoDescEn:
      'Discipline builds the body. Recovery builds the champion. Explore our sauna, steam room, and cold bath recovery zone at VIP GYM UMM SALAL ALI.',
  },
  {
    id: 'gallery',
    slug: 'gallery',
    labelAr: 'المعرض',
    labelEn: 'Gallery',
    seoTitleAr: 'معرض الصور – VIP GYM أم صلال علي، قطر',
    seoTitleEn: 'Photo Gallery – VIP GYM UMM SALAL ALI',
    seoDescAr:
      'صور حقيقية لفرع VIP GYM أم صلال علي: الواجهة الخارجية، الاستقبال، مضمار الكروس فت، الملاكمة، الكارديو، أجهزة القوة والساونا.',
    seoDescEn:
      'Real photographs of VIP GYM UMM SALAL ALI: exterior, reception, functional red turf, boxing rig, treadmills, strength halls, and sauna.',
  },
  {
    id: 'memberships',
    slug: 'memberships',
    labelAr: 'الاشتراكات',
    labelEn: 'Memberships',
    seoTitleAr: 'الاشتراكات والباقات – VIP GYM أم صلال علي، قطر',
    seoTitleEn: 'Memberships – VIP GYM UMM SALAL ALI',
    seoDescAr:
      'تواصل معنا للاستفسار عن باقات الاشتراك الحالية في VIP GYM أم صلال علي، مقابل الميرة هايبرماركت.',
    seoDescEn:
      'Explore editable membership plans and send an inquiry directly to VIP GYM UMM SALAL ALI.',
  },
  {
    id: 'contact',
    slug: 'contact',
    labelAr: 'تواصل معنا',
    labelEn: 'Contact',
    seoTitleAr: 'اتصل بنا والموقع – VIP GYM أم صلال علي، قطر',
    seoTitleEn: 'Contact & Location – VIP GYM UMM SALAL ALI',
    seoDescAr:
      'قم بزيارة VIP GYM UMM SALAL ALI — مبنى رقم 87، شارع 870، المنطقة 71، أم صلال علي، قطر. هاتف +974 7766 2248.',
    seoDescEn:
      'Visit VIP GYM UMM SALAL ALI — Building 87, Street 870, Zone 71, Umm Salal Ali, Qatar. Phone +974 7766 2248.',
  },
];

export const HEADER_NAV_IDS: PageRoute[] = [
  'facilities',
  'services',
  'transformations',
  'gallery',
  'memberships',
];

export function getRouteDef(id: PageRoute): RouteDefinition {
  return PUBLIC_ROUTES.find((r) => r.id === id) ?? PUBLIC_ROUTES[0];
}

export function buildRouteHash(lang: Lang, route: PageRoute): string {
  if (route === 'admin') return '#/admin';
  const def = getRouteDef(route);
  return def.slug ? `#/${lang}/${def.slug}` : `#/${lang}`;
}

export function parseLocationHash(
  hash: string,
  fallbackLang: Lang = 'ar'
): { lang: Lang; route: PageRoute } {
  const clean = hash.replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  if (!clean) {
    return { lang: fallbackLang, route: 'home' };
  }
  const parts = clean.split('/').filter(Boolean);
  if (parts[0] === 'admin') {
    return { lang: fallbackLang, route: 'admin' };
  }
  let lang: Lang = fallbackLang;
  let slug = '';
  if (parts[0] === 'ar' || parts[0] === 'en') {
    lang = parts[0];
    slug = parts[1] || '';
  } else {
    slug = parts[0];
  }

  // Support legacy slug aliases
  if (slug === 'membership') slug = 'memberships';
  if (slug === 'transformations') slug = 'recovery';

  const matched = PUBLIC_ROUTES.find((r) => r.slug === slug || r.id === slug);
  return { lang, route: matched ? matched.id : 'home' };
}
