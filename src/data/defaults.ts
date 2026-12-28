export interface WebsiteSettingsDoc {
  phone: string;
  whatsappNumber: string;
  whatsappEnabled: boolean;
  instagramUrl: string;
  googleMapsUrl: string;
  addressAr: string;
  addressEn: string;
  openingHoursAr: string;
  openingHoursEn: string;
  hoursNoteAr: string;
  hoursNoteEn: string;
  hoursConfirmed: boolean;
  heroHeadlineAr: string;
  heroHeadlineEn: string;
  heroSubtitleAr: string;
  heroSubtitleEn: string;
  seoTitleAr: string;
  seoTitleEn: string;
  seoDescAr: string;
  seoDescEn: string;
}

export interface MembershipPlanDoc {
  id: string;
  nameAr: string;
  nameEn: string;
  durationAr: string;
  durationEn: string;
  price: string;
  promoPrice: string;
  currency: string;
  descriptionAr: string;
  descriptionEn: string;
  benefitsAr: string[];
  benefitsEn: string[];
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface ServiceDoc {
  id: string;
  index: string;
  nameAr: string;
  nameEn: string;
  shortAr: string;
  shortEn: string;
  descriptionAr: string;
  descriptionEn: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
}

export interface TrainerDoc {
  id: string;
  nameAr: string;
  nameEn: string;
  roleAr: string;
  roleEn: string;
  bioAr: string;
  bioEn: string;
  imageUrl: string;
  isVisible: boolean;
  sortOrder: number;
}

export type GalleryCategoryKey =
  | 'Gym Interior'
  | 'Cardio'
  | 'Strength'
  | 'Equipment'
  | 'Training'
  | 'Community';

export interface GalleryImageDoc {
  id: string;
  titleAr: string;
  titleEn: string;
  captionAr: string;
  captionEn: string;
  category: GalleryCategoryKey;
  imageUrl: string;
  isBranchPhoto: boolean;
  isHomeFeatured: boolean;
  sortOrder: number;
}

export interface PromotionDoc {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  badgeAr: string;
  badgeEn: string;
  isActive: boolean;
}

export interface InquiryDoc {
  id: string;
  refCode: string;
  fullName: string;
  phone: string;
  email: string;
  preferredLang: 'ar' | 'en';
  planId: string;
  planName: string;
  message: string;
  status: 'new' | 'pending' | 'contacted' | 'confirmed' | 'archived';
  internalNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessageDoc {
  id: string;
  refCode: string;
  fullName: string;
  phone: string;
  email: string;
  topic: string;
  preferredLang: 'ar' | 'en';
  message: string;
  status: 'new' | 'pending' | 'resolved' | 'archived';
  internalNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ActivityLogDoc {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt?: unknown;
}

export interface AdminRoleDoc {
  uid: string;
  email: string;
  role: 'super_admin' | 'admin' | 'editor';
  createdAt?: unknown;
}

export interface FirestoreCollectionCounts {
  settingsExists: boolean;
  plans: number;
  services: number;
  trainers: number;
  gallery: number;
  promotions: number;
  inquiries: number;
  messages: number;
  admins: number;
  logs: number;
}

export const UPLOADED_MEDIA = {
  logo: '/vip-logo.png',
  exterior: '/vip-exterior.jpg',
  reception: '/assets/aistudio/__________2026-12-28_161737_c4e1f70c.png',
  functionalTurfHero: '/assets/aistudio/__________2026-12-28_161540_1b9997df.png',
  functionalTurfAlt: '/assets/aistudio/__________2026-12-28_161614_c25801c6.png',
  crossfitBikesBay: '/assets/aistudio/__________2026-12-28_161330_c6baa62b.png',
  treadmillsRow1: '/assets/aistudio/__________2026-12-28_161520_4974d6e1.png',
  treadmillsTouch: '/assets/aistudio/__________2026-12-28_161430_547fafb7.png',
  strengthEvo: '/assets/aistudio/__________2026-12-28_161313_5442cf6e.png',
  strengthPrecor: '/assets/aistudio/__________2026-12-28_161558_989aa50d.png',
  strengthHall: '/assets/aistudio/__________2026-12-28_161630_65b7a490.png',
  freeWeightsCables: '/assets/aistudio/__________2026-12-28_161642_7ce5ce7b.png',
  octagonBoxing: '/assets/aistudio/__________2026-12-28_161705_6da8c868.png',
  saunaRoom: '/assets/aistudio/__________2026-12-28_161416_370c38fd.png',
  coachDumbbellPoster: '/assets/aistudio/photo_5879617586515873952_y_8ab70d85.jpg',
  coachGilbertPoster: '/assets/aistudio/photo_5879617586515873953_x_fdf311b2.jpg',
  boxingPoster: '/assets/aistudio/photo_5879617586515873954_x_1e98d78e.jpg',
  functionalPromoPoster: '/assets/aistudio/photo_5879617586515873955_y_d105f359.jpg',
  recoveryPoster: '/assets/aistudio/photo_5879617586515873956_y_8251dc65.jpg',
} as const;

export const DEFAULT_SETTINGS: WebsiteSettingsDoc = {
  phone: '+974 7766 2248',
  whatsappNumber: '97477662248',
  whatsappEnabled: true,
  instagramUrl: '',
  googleMapsUrl: 'https://maps.app.goo.gl/5yEL5hyqcjw4t66L7',
  addressAr: 'مبنى رقم 87، شارع 870، المنطقة 71، أم صلال علي، قطر (مقابل الميرة هايبرماركت، الطابق الثاني)',
  addressEn: 'Building 87, Street 870, Zone 71, Umm Salal Ali, Qatar (Opp. Al Meera Hypermarket, 2nd Floor)',
  openingHoursAr: 'يومياً (تواصل معنا لتأكيد المواعيد)',
  openingHoursEn: 'Daily (Call us to confirm branch hours)',
  hoursNoteAr: 'كوتش جيلبرت متواجد من 5:00 صباحاً حتى 5:00 مساءً حسب البوستر الرسمي.',
  hoursNoteEn: 'Coach Gilbert is available 5:00 AM – 5:00 PM as shown on official branch material.',
  hoursConfirmed: false,
  heroHeadlineAr: 'أقوى كل يوم. أفضل في كل شيء.',
  heroHeadlineEn: 'STRONGER EVERY DAY. BETTER IN EVERY WAY.',
  heroSubtitleAr: 'اكتشف VIP GYM أم صلال علي — قوة، كارديو، ملاكمة، واستشفاء متكامل في الطابق الثاني مقابل الميرة هايبرماركت.',
  heroSubtitleEn: 'Train at VIP GYM Umm Salal Ali — strength, cardio, boxing, functional turf, and sauna recovery opp. Al Meera Hypermarket.',
  seoTitleAr: 'VIP GYM UMM SALAL ALI – في آي بي جيم أم صلال علي | قطر',
  seoTitleEn: 'VIP GYM UMM SALAL ALI – Gym in Umm Salal Ali, Qatar',
  seoDescAr: 'نادي VIP GYM في مبنى رقم 87، شارع 870، المنطقة 71، أم صلال علي، قطر. هاتف +974 7766 2248.',
  seoDescEn: 'Complete strength, cardio, boxing, and recovery gym at Building 87, Street 870, Zone 71, Umm Salal Ali, Qatar.',
};

export const GOOGLE_MAPS_EMBED_URL =
  'https://maps.google.com/maps?q=25.4743813,51.3894371+(VIP+GYM+UMM+SALAL+ALI)&z=17&ie=UTF8&output=embed';

export const DEFAULT_FACILITIES = [
  {
    id: 'strength-machines',
    index: '01',
    icon: 'shield' as const,
    isTrainingZone: true,
    imageUrl: UPLOADED_MEDIA.strengthPrecor,
    nameAr: 'صالات أجهزة القوة',
    nameEn: 'Strength & Machine Halls',
    descAr:
      'صالات واسعة مزودة بأجهزة Evo و Precor المحمّلة بالأوزان والمحددة للمقاومة لاستهداف جميع العضلات بدقة.',
    descEn:
      'Spacious halls stocked with Evo and Precor selectorized and plate-loaded machines built for progressive resistance.',
  },
  {
    id: 'functional-turf',
    index: '02',
    icon: 'layers' as const,
    isTrainingZone: true,
    imageUrl: UPLOADED_MEDIA.functionalTurfHero,
    nameAr: 'منطقة التدريب الوظيفي والكروس فت',
    nameEn: 'Functional & CrossFit Turf',
    descAr:
      'مضمار أحمر مميز مع مسار سرعة مرقم، هيكل علوي للتمارين الحركية، صناديق بليومترك، كيتل بيلز، وجهاز SkiErg.',
    descEn:
      'Signature red turf sprint lane, overhead pull-up rig, plyo boxes, kettlebells, rowing ergometers, and SkiErg.',
  },
  {
    id: 'cardio-zone',
    index: '03',
    icon: 'activity' as const,
    isTrainingZone: true,
    imageUrl: UPLOADED_MEDIA.treadmillsTouch,
    nameAr: 'منطقة الكارديو والشاشات الذكية',
    nameEn: 'Cardio & Touchscreen Treadmills',
    descAr:
      'صفوف من أجهزة الجري الحديثة Body Strong المزودة بشاشات تفاعلية، دراجات ثابتة، وأجهزة تجديف أمام الإضاءة الطبيعية.',
    descEn:
      'Commercial rows of Body Strong touchscreen treadmills alongside upright bikes and rowing stations.',
  },
  {
    id: 'boxing-octagon',
    index: '04',
    icon: 'dumbbell' as const,
    isTrainingZone: true,
    imageUrl: UPLOADED_MEDIA.octagonBoxing,
    nameAr: 'ساحة الملاكمة وهيكل Octagon',
    nameEn: 'Boxing & Octagon Rig',
    descAr:
      'هيكل Octagon متكامل مع أكياس ملاكمة معلّقة ثقيلة ودمية تدريب لرفع القوة الانفجارية والسرعة واللياقة.',
    descEn:
      'Black Octagon functional frame paired with heavy hanging boxing bags and striking dummy for combat conditioning.',
  },
  {
    id: 'sauna',
    index: '05',
    icon: 'droplets' as const,
    isTrainingZone: true,
    imageUrl: UPLOADED_MEDIA.saunaRoom,
    nameAr: 'الساونا الخشبية',
    nameEn: 'Cedar Sauna Room',
    descAr: 'ساونا خشبية فاخرة بإضاءة دافئة ولوحة تحكم رقمية لتحسين الدورة الدموية وإرخاء العضلات بعد التمرين.',
    descEn: 'Warm LED-lit wooden sauna equipped with digital temperature control for muscle relaxation and recovery.',
  },
  {
    id: 'steam-room',
    index: '06',
    icon: 'droplets' as const,
    isTrainingZone: false,
    nameAr: 'غرفة البخار',
    nameEn: 'Steam Room',
    descAr: 'موثقة ضمن قسم الاستشفاء في بوستر VIP GYM لدعم التنفس والاسترخاء وتنقية المسام.',
    descEn: 'Featured in the official VIP GYM recovery zone for respiratory refresh, stress relief, and skin care.',
  },
  {
    id: 'cold-bath',
    index: '07',
    icon: 'shield' as const,
    isTrainingZone: false,
    nameAr: 'الحوض البارد (Cold Bath)',
    nameEn: 'Cold Bath Recovery',
    descAr: 'حوض استشفاء بارد لتقليل إجهاد العضلات وتسريع التعافي ورفع التركيز والنشاط بعد الحصص القوية.',
    descEn: 'Cold immersion bath listed in our recovery suite to reduce soreness, speed recovery, and boost focus.',
  },
  {
    id: 'free-weights',
    index: '08',
    icon: 'dumbbell' as const,
    isTrainingZone: false,
    nameAr: 'الأوزان الحرة والدمبلز',
    nameEn: 'Free Weights & Cable Crossover',
    descAr: 'رفوف دمبلز متعددة الأوزان، حوامل أقراص أولمبية، ومحطات كوابل مزدوجة لتدريبات القوة الكاملة.',
    descEn: 'Heavy-duty dumbbells, Olympic plate trees, adjustable benches, and dual cable crossover towers.',
  },
  {
    id: 'reception-parking',
    index: '09',
    icon: 'car' as const,
    isTrainingZone: false,
    nameAr: 'استقبال ومواقف أمام المبنى',
    nameEn: 'Reception Lounge & Parking',
    descAr: 'مكتب استقبال عصري ومنطقة انتظار مريحة مع مواقف سيارات متاحة مباشرة أمام مبنى 87 بأم صلال علي.',
    descEn: 'Welcoming reception desk, lounge seating, and ample front parking at Building 87, Umm Salal Ali.',
  },
];

export const DEFAULT_SERVICES: ServiceDoc[] = [
  {
    id: 'strength-training',
    index: '01',
    nameAr: 'تدريب القوة',
    nameEn: 'Strength Training',
    shortAr: 'بناء القوة والصلابة باستخدام أجهزة Evo و Precor والأوزان الحرة.',
    shortEn: 'Build real power across Evo & Precor machines, cables, and heavy free weights.',
    descriptionAr:
      'برامج مقاومة متدرجة تركز على الحركات المركّبة وبناء الكتلة العضلية بأعلى مستويات الأمان والتحكم.',
    descriptionEn:
      'Progressive resistance routines targeting compound lifts, muscular balance, and measurable strength gains.',
    imageUrl: UPLOADED_MEDIA.strengthPrecor,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'boxing',
    index: '02',
    nameAr: 'الملاكمة (Boxing)',
    nameEn: 'Boxing Training',
    shortAr: 'قوة وثقة ولياقة عالية عبر أكياس الملاكمة وتدريبات اللكم.',
    shortEn: 'Build power, confidence, and stamina with heavy-bag and technique drills.',
    descriptionAr:
      'حصص ملاكمة وتكييف بدني داخل ساحة الأكياس المعلّقة لتحسين التنسيق الحركي وحرق السعرات بكفاءة عالية.',
    descriptionEn:
      'Structured boxing conditioning inside our heavy-bag zone to sharpen reflexes, endurance, and striking power.',
    imageUrl: UPLOADED_MEDIA.boxingPoster,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'kickboxing',
    index: '03',
    nameAr: 'الكيك بوكسينج',
    nameEn: 'Kickboxing',
    shortAr: 'إطلاق السرعة والرشاقة وتحمل كامل للجسم.',
    shortEn: 'Unleash speed, agility, and full-body athletic conditioning.',
    descriptionAr:
      'تدريب يجمع بين لكمات الملاكمة وركلات اللياقة القتالية لبناء عضلات متناسقة ولياقة قلبية ممتازة.',
    descriptionEn:
      'High-energy striking combinations designed to elevate agility, core strength, and aerobic output.',
    imageUrl: UPLOADED_MEDIA.octagonBoxing,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'functional-crossfit',
    index: '04',
    nameAr: 'التدريب الوظيفي والكروس فت',
    nameEn: 'Functional & CrossFit Zone',
    shortAr: 'مضمار أحمر مخصص لتمارين السرعة والدوائر عالية الكثافة.',
    shortEn: 'Red turf sprint track built for dynamic circuits and metabolic conditioning.',
    descriptionAr:
      'استفد من مسار السرعة المرقم، صناديق البليومترك، الكيتل بيلز، جهاز SkiErg، والهيكل العلوي لرفع لياقتك الشاملة.',
    descriptionEn:
      'Train across numbered sprint lanes, plyometric boxes, kettlebells, SkiErg, rowing machines, and overhead rigs.',
    imageUrl: UPLOADED_MEDIA.functionalTurfAlt,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'cardio-conditioning',
    index: '05',
    nameAr: 'الكارديو واللياقة البدنية',
    nameEn: 'Cardio & Conditioning',
    shortAr: 'أجهزة جري ذكية ودراجات وتجديف لتقوية القلب والتحمل.',
    shortEn: 'Smart touchscreen treadmills, bikes, and rowers for endurance and fat burn.',
    descriptionAr:
      'خيارات كارديو متعددة المستويات لدعم صحة القلب وتحسين الأداء اليومي ورفع معدل الحرق.',
    descriptionEn:
      'Versatile cardio stations built for steady-state endurance, incline walking, and interval conditioning.',
    imageUrl: UPLOADED_MEDIA.treadmillsTouch,
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 'personal-training',
    index: '06',
    nameAr: 'التدريب الشخصي والبرامج المخصصة',
    nameEn: 'Personal Training & Programs',
    shortAr: 'متابعة فردية خطوة بخطوة تشمل كوتش جيلبرت (5 ص – 5 م).',
    shortEn: 'One-on-one coaching and personalized plans, including Coach Gilbert (5AM – 5PM).',
    descriptionAr:
      'برامج تدريب مصممة حسب هدفك ومستواك مع متابعة مباشرة للأداء والتكنيك الصحيح لبناء العضلات أو إنقاص الوزن.',
    descriptionEn:
      'Customized workout programming focused on proper form, progressive overload, and steady accountability.',
    imageUrl: UPLOADED_MEDIA.coachGilbertPoster,
    isActive: true,
    sortOrder: 6,
  },
  {
    id: 'weight-loss',
    index: '07',
    nameAr: 'إنقاص الوزن وتشكيل الجسم',
    nameEn: 'Weight Loss & Conditioning',
    shortAr: 'خطط عملية تجمع بين المقاومة والكارديو لتحقيق أفضل نتيجة.',
    shortEn: 'Balanced strength and conditioning plans designed to lean out safely.',
    descriptionAr:
      'برامج متوازنة تركز على خفض نسبة الدهون والحفاظ على الكتلة العضلية والنشاط اليومي.',
    descriptionEn:
      'Structured fat-loss training combining metabolic circuits, cardio, and strength progression.',
    imageUrl: UPLOADED_MEDIA.functionalPromoPoster,
    isActive: true,
    sortOrder: 7,
  },
  {
    id: 'muscle-building',
    index: '08',
    nameAr: 'بناء العضلات ورفع الأوزان',
    nameEn: 'Muscle Building & Bodybuilding',
    shortAr: 'تجهيزات متكاملة لتمارين الضخامة العضلية والعزل الدقيق.',
    shortEn: 'Complete hypertrophy setups with plate-loaded machines, cables, and heavy dumbbells.',
    descriptionAr:
      'صالة مجهزة بأحدث أجهزة الدفع والسحب والكوابل والأوزان الحرة لبناء قوام رياضي متوازن.',
    descriptionEn:
      'Plate-loaded presses, cable stacks, and heavy dumbbells curated for focused hypertrophy training.',
    imageUrl: UPLOADED_MEDIA.strengthHall,
    isActive: true,
    sortOrder: 8,
  },
  {
    id: 'recovery-spa',
    index: '09',
    nameAr: 'الاستشفاء (ساونا، بخار، حوض بارد)',
    nameEn: 'Recovery: Sauna, Steam & Cold Bath',
    shortAr: 'تعافٍ أسرع ونشاط متجدد بعد التمارين الشاقة.',
    shortEn: 'Recover, refresh, and perform with our sauna, steam room, and cold bath.',
    descriptionAr:
      'ثلاثي الاستشفاء المتكامل في VIP GYM للمساعدة في إرخاء العضلات، تحسين الدورة الدموية، وتقليل إجهاد ما بعد التمرين.',
    descriptionEn:
      'Complete post-workout recovery suite built to reduce soreness, relieve stress, and restore energy.',
    imageUrl: UPLOADED_MEDIA.saunaRoom,
    isActive: true,
    sortOrder: 9,
  },
];

export const DEFAULT_PLANS: MembershipPlanDoc[] = [
  {
    id: 'monthly',
    nameAr: 'العضوية الشهرية',
    nameEn: 'Standard Monthly',
    durationAr: 'شهر واحد',
    durationEn: '1 Month',
    price: '',
    promoPrice: '',
    currency: 'QAR',
    descriptionAr: 'دخول كامل إلى صالات القوة، الأوزان الحرة، الكارديو، ومضمار التدريب الوظيفي.',
    descriptionEn: 'Flexible single-month access to strength halls, free weights, cardio, and red turf zone.',
    benefitsAr: [
      'الدخول الكامل لصالات أجهزة القوة والأوزان الحرة',
      'استخدام أجهزة الكارديو والشاشات الذكية',
      'منطقة التدريب الوظيفي والملاكمة',
      'مواقف سيارات أمام المبنى',
    ],
    benefitsEn: [
      'Full Strength & Free Weights floor access',
      'Touchscreen Cardio Zone access',
      'Functional turf & boxing rig access',
      'Convenient front parking at Building 87',
    ],
    isFeatured: false,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'quarterly',
    nameAr: 'باقة VIP للالتزام',
    nameEn: 'VIP Commitment Plan',
    durationAr: '3 أشهر',
    durationEn: '3 Months',
    price: '',
    promoPrice: '',
    currency: 'QAR',
    descriptionAr: 'مثالية لبناء عادة تدريبية مستمرة مع الاستفادة من مرافق الاستشفاء والتدريب المتنوع.',
    descriptionEn: 'Built for consistent progress combining strength, conditioning, boxing, and recovery.',
    benefitsAr: [
      'جميع مزايا العضوية الشهرية',
      'تواصل مباشر لتفعيل مرافق الساونا والبخار والحوض البارد',
      'أولوية الاستفسار عن برامج التدريب الشخصي',
      'دعم ومتابعة في صالة التدريب',
    ],
    benefitsEn: [
      'All Standard Monthly floor access',
      'Ask reception for Sauna, Steam & Cold Bath access',
      'Priority Personal Training consultation',
      'Supportive on-floor training environment',
    ],
    isFeatured: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'annual',
    nameAr: 'العضوية السنوية',
    nameEn: 'Full-Year VIP Membership',
    durationAr: '12 شهراً',
    durationEn: '12 Months',
    price: '',
    promoPrice: '',
    currency: 'QAR',
    descriptionAr: 'تجربة تدريبية شاملة طوال العام في VIP GYM أم صلال علي، مقابل الميرة هايبرماركت.',
    descriptionEn: 'Year-round training home at VIP GYM Umm Salal Ali, opp. Al Meera Hypermarket.',
    benefitsAr: [
      'دخول غير محدود للمرافق طوال السنة',
      'القوة، الكارديو، الكروس فت والملاكمة',
      'إمكانية الاستفسار عن باقات الاستشفاء الكاملة',
      'سهولة الوصول ومواقف السيارات',
    ],
    benefitsEn: [
      'Year-round access to all training zones',
      'Strength, Cardio, CrossFit Turf & Boxing',
      'Recovery suite access inquiries available',
      'Easy access & front parking',
    ],
    isFeatured: false,
    isActive: true,
    sortOrder: 3,
  },
];

export const DEFAULT_GALLERY: GalleryImageDoc[] = [
  {
    id: 'gal-functional-hero',
    titleAr: 'مضمار التدريب الوظيفي والكروس فت',
    titleEn: 'Functional Red Turf & Sprint Lane',
    captionAr: 'مضمار أحمر مميز مع شعار VIP GYM المضيء، مسار سرعة مرقم، SkiErg، أكياس ملاكمة وصناديق بليومترك.',
    captionEn: 'Signature red turf with illuminated VIP GYM signage, numbered sprint track, SkiErg, heavy bags, and plyo boxes.',
    category: 'Training',
    imageUrl: UPLOADED_MEDIA.functionalTurfHero,
    isBranchPhoto: true,
    isHomeFeatured: true,
    sortOrder: 1,
  },
  {
    id: 'gal-exterior',
    titleAr: 'واجهة VIP GYM أم صلال علي',
    titleEn: 'VIP GYM Umm Salal Ali Exterior',
    captionAr: 'المبنى الرئيسي رقم 87 مع لوحة في آي بي جيم ومواقف السيارات أمام المدخل مباشرة.',
    captionEn: 'Building 87 exterior facade showing Arabic and English VIP GYM signage and front parking.',
    category: 'Gym Interior',
    imageUrl: UPLOADED_MEDIA.exterior,
    isBranchPhoto: true,
    isHomeFeatured: true,
    sortOrder: 2,
  },
  {
    id: 'gal-sauna',
    titleAr: 'الساونا الخشبية الفاخرة',
    titleEn: 'Cedar Wood Sauna Suite',
    captionAr: 'غرفة ساونا خشبية بإضاءة دافئة ولوحة تحكم رقمية للاسترخاء والاستشفاء العضلي.',
    captionEn: 'Warm LED-lit wooden sauna with stones, bucket, and Huaxi digital control panel.',
    category: 'Equipment',
    imageUrl: UPLOADED_MEDIA.saunaRoom,
    isBranchPhoto: true,
    isHomeFeatured: true,
    sortOrder: 3,
  },
  {
    id: 'gal-octagon',
    titleAr: 'هيكل Octagon ومنطقة الملاكمة',
    titleEn: 'Octagon Rig & Boxing Zone',
    captionAr: 'هيكل أسود احترافي مع أكياس ملاكمة ثقيلة ودمية تدريب لتمارين الكيك بوكسينج واللياقة.',
    captionEn: 'Heavy-duty black Octagon training frame outfitted with hanging punching bags and striking dummy.',
    category: 'Training',
    imageUrl: UPLOADED_MEDIA.octagonBoxing,
    isBranchPhoto: true,
    isHomeFeatured: true,
    sortOrder: 4,
  },
  {
    id: 'gal-treadmills-touch',
    titleAr: 'أجهزة الجري الذكية Body Strong',
    titleEn: 'Body Strong Touchscreen Treadmills',
    captionAr: 'صف متكامل من أجهزة الجري الحديثة المزودة بشاشات تفاعلية وشاشات عرض علوية.',
    captionEn: 'Row of white and black Body Strong touchscreen treadmills lined beside full-length mirrors.',
    category: 'Cardio',
    imageUrl: UPLOADED_MEDIA.treadmillsTouch,
    isBranchPhoto: true,
    isHomeFeatured: true,
    sortOrder: 5,
  },
  {
    id: 'gal-reception',
    titleAr: 'مكتب الاستقبال ومنطقة الانتظار',
    titleEn: 'Reception Desk & Lounge',
    captionAr: 'واجهة استقبال تحمل شعار VIP GYM وسط جداريات فنية ملهمة ومقاعد انتظار مريحة.',
    captionEn: 'Reception counter featuring the VIP GYM emblem, vibrant wall murals, and leather lounge seating.',
    category: 'Gym Interior',
    imageUrl: UPLOADED_MEDIA.reception,
    isBranchPhoto: true,
    isHomeFeatured: false,
    sortOrder: 6,
  },
  {
    id: 'gal-functional-alt',
    titleAr: 'زاوية أكياس الملاكمة والمضمار الأحمر',
    titleEn: 'VIP GYM Functional Rack & Track',
    captionAr: 'إطلالة واسعة على مسار START وحامل VIP GYM الأحمر وكيس اللكم السريع.',
    captionEn: 'Wide view of the START sprint lane, red VIP GYM rack, kettlebells, and teardrop boxing bag.',
    category: 'Training',
    imageUrl: UPLOADED_MEDIA.functionalTurfAlt,
    isBranchPhoto: true,
    isHomeFeatured: false,
    sortOrder: 7,
  },
  {
    id: 'gal-crossfit-bikes',
    titleAr: 'دراجات الكارديو والتجديف بالمنطقة الحمراء',
    titleEn: 'Cardio Bikes & SkiErg Bay',
    captionAr: 'دراجات ثابتة وجهاز تجديف و SkiErg بإضاءة نهارية طبيعية.',
    captionEn: 'Stationary bikes, rowing machine, and SkiErg positioned along wide sunlit windows.',
    category: 'Cardio',
    imageUrl: UPLOADED_MEDIA.crossfitBikesBay,
    isBranchPhoto: true,
    isHomeFeatured: false,
    sortOrder: 8,
  },
  {
    id: 'gal-treadmills-row1',
    titleAr: 'صالة أجهزة الجري والمرايا',
    titleEn: 'Main Treadmill Row',
    captionAr: 'صف إضافي من أجهزة الجري التجارية مع إضاءة حديثة ومساحة حركة مريحة.',
    captionEn: 'Second dedicated row of commercial treadmills with mirrors and mounted TVs.',
    category: 'Cardio',
    imageUrl: UPLOADED_MEDIA.treadmillsRow1,
    isBranchPhoto: true,
    isHomeFeatured: false,
    sortOrder: 9,
  },
  {
    id: 'gal-strength-precor',
    titleAr: 'أجهزة Precor و Evo للقوة',
    titleEn: 'Precor & Evo Strength Machines',
    captionAr: 'مجموعة متكاملة من أجهزة القوة المخصصة للجزء السفلي والعلوي.',
    captionEn: 'Selectorized Precor and Evo machines targeting lower-body and upper-body strength.',
    category: 'Strength',
    imageUrl: UPLOADED_MEDIA.strengthPrecor,
    isBranchPhoto: true,
    isHomeFeatured: false,
    sortOrder: 10,
  },
  {
    id: 'gal-strength-evo',
    titleAr: 'قاعة المقاومة — Focus Your Goals',
    titleEn: 'Evo Resistance & Machine Hall',
    captionAr: 'أجهزة Evo البيضاء والسوداء بجانب مرايا كاملة ولوحات تحفيزية.',
    captionEn: 'Modern white and black Evo resistance stations flanked by motivational wall panels.',
    category: 'Strength',
    imageUrl: UPLOADED_MEDIA.strengthEvo,
    isBranchPhoto: true,
    isHomeFeatured: false,
    sortOrder: 11,
  },
  {
    id: 'gal-strength-hall',
    titleAr: 'صالة الأجهزة المحمّلة بالأوزان',
    titleEn: 'Plate-Loaded Strength Corridor',
    captionAr: 'ممر واسع من أجهزة المقاومة البيضاء ومحطات الكوابل والأوزان الحرة.',
    captionEn: 'Extended aisle of plate-loaded Evo machines, cable stations, and dumbbell racks.',
    category: 'Strength',
    imageUrl: UPLOADED_MEDIA.strengthHall,
    isBranchPhoto: true,
    isHomeFeatured: false,
    sortOrder: 12,
  },
  {
    id: 'gal-free-weights',
    titleAr: 'منطقة الأوزان والأقراص والكوابل',
    titleEn: 'Plate Trees & Cable Crossover',
    captionAr: 'حوامل أقراص أولمبية وأرضيات مطاطية ومحطات كوابل متعددة الاستخدام.',
    captionEn: 'Heavy Olympic plates, protective flooring mats, and dual-stack cable crossover machines.',
    category: 'Equipment',
    imageUrl: UPLOADED_MEDIA.freeWeightsCables,
    isBranchPhoto: true,
    isHomeFeatured: false,
    sortOrder: 13,
  },
  {
    id: 'gal-recovery-poster',
    titleAr: 'ملصق الساونا والبخار والحوض البارد',
    titleEn: 'Recovery Suite Official Poster',
    captionAr: 'تفاصيل خدمات الساونا وغرفة البخار والحوض البارد في فرع أم صلال علي — المنطقة 71.',
    captionEn: 'Official VIP GYM poster detailing sauna, steam room, and cold bath benefits.',
    category: 'Community',
    imageUrl: UPLOADED_MEDIA.recoveryPoster,
    isBranchPhoto: false,
    isHomeFeatured: false,
    sortOrder: 14,
  },
  {
    id: 'gal-coach-gilbert',
    titleAr: 'بوستر كوتش جيلبرت (5 ص – 5 م)',
    titleEn: 'Coach Gilbert Official Poster',
    captionAr: 'برامج تدريب القوة وإنقاص الوزن وبناء العضلات مع كوتش جيلبرت.',
    captionEn: 'Official poster featuring Coach Gilbert (5AM – 5PM): strength, weight loss, muscle building.',
    category: 'Community',
    imageUrl: UPLOADED_MEDIA.coachGilbertPoster,
    isBranchPhoto: false,
    isHomeFeatured: false,
    sortOrder: 15,
  },
  {
    id: 'gal-boxing-poster',
    titleAr: 'بوستر الملاكمة والكيك بوكسينج',
    titleEn: 'Boxing & Kickboxing Poster',
    captionAr: 'تدريبات الملاكمة والكيك بوكسينج واللياقة في VIP GYM أم صلال علي.',
    captionEn: 'Official poster highlighting Boxing, Kickboxing, and Fitness programs.',
    category: 'Community',
    imageUrl: UPLOADED_MEDIA.boxingPoster,
    isBranchPhoto: false,
    isHomeFeatured: false,
    sortOrder: 16,
  },
];

export const DEFAULT_TRAINERS: TrainerDoc[] = [
  {
    id: 'coach-gilbert',
    nameAr: 'كوتش جيلبرت',
    nameEn: 'Coach Gilbert',
    roleAr: 'مدرب لياقة وتدريب شخصي (5:00 ص – 5:00 م)',
    roleEn: 'Personal Trainer (5AM – 5PM)',
    bioAr: 'متخصص في تدريب القوة، إنقاص الوزن، بناء العضلات، والبرامج المخصصة حسب البوستر الرسمي لـ VIP GYM.',
    bioEn: 'Strength training, weight loss, muscle building, and personalized programs as featured on official VIP GYM material.',
    imageUrl: UPLOADED_MEDIA.coachGilbertPoster,
    isVisible: true,
    sortOrder: 1,
  },
  {
    id: 'strength-coach',
    nameAr: 'مدرب القوة وكمال الأجسام',
    nameEn: 'Strength & Conditioning Coach',
    roleAr: 'تدريب الأوزان الثقيلة وتطوير القوة',
    roleEn: 'Heavy Weights & Strength Training',
    bioAr: 'إشراف ميداني في صالة الأجهزة والأوزان الحرة لبناء القوة ورفع الثقة بالأداء الصحيح.',
    bioEn: 'Hands-on guidance inside our machine and free-weight halls — building bodies and boosting confidence.',
    imageUrl: UPLOADED_MEDIA.coachDumbbellPoster,
    isVisible: true,
    sortOrder: 2,
  },
  {
    id: 'boxing-coach',
    nameAr: 'مدرب الملاكمة والكيك بوكسينج',
    nameEn: 'Boxing & Kickboxing Coach',
    roleAr: 'الملاكمة، الكيك بوكسينج، واللياقة',
    roleEn: 'Boxing, Kickboxing & Fitness',
    bioAr: 'حصص تركز على القوة والسرعة والرشاقة وتحمل كامل للجسم باستخدام أكياس الملاكمة ومعدات التكييف.',
    bioEn: 'Focused combat conditioning sessions to build power, speed, agility, and endurance.',
    imageUrl: UPLOADED_MEDIA.boxingPoster,
    isVisible: true,
    sortOrder: 3,
  },
];

export const GALLERY_CATEGORIES: { key: 'All' | GalleryCategoryKey; labelAr: string; labelEn: string }[] = [
  { key: 'All', labelAr: 'الكل', labelEn: 'All' },
  { key: 'Gym Interior', labelAr: 'داخل النادي', labelEn: 'Gym Interior' },
  { key: 'Cardio', labelAr: 'الكارديو', labelEn: 'Cardio' },
  { key: 'Strength', labelAr: 'القوة', labelEn: 'Strength' },
  { key: 'Equipment', labelAr: 'الأجهزة', labelEn: 'Equipment' },
  { key: 'Training', labelAr: 'التدريب', labelEn: 'Training' },
  { key: 'Community', labelAr: 'البوسترات', labelEn: 'Posters' },
];

export function buildWhatsAppHref(
  whatsappNumber: string,
  lang: 'ar' | 'en',
  customMessage?: string
): string | null {
  const digits = whatsappNumber.replace(/[^\d]/g, '');
  if (!digits || digits.length < 7) return null;
  const fallback =
    lang === 'ar'
      ? 'مرحباً VIP GYM أم صلال علي، أريد الاستفسار عن الاشتراكات.'
      : 'Hello VIP GYM Umm Salal Ali, I would like to inquire about memberships.';
  return `https://wa.me/${digits}?text=${encodeURIComponent(customMessage || fallback)}`;
}
