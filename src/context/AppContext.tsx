import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  BOOTSTRAPPED_ADMIN_UID,
  auth,
  logOut,
  signInWithEmail,
  signInWithGoogle,
  testConnection,
} from '../lib/firebase';
import {
  checkIsAdminInDb,
  fetchPromotions,
  fetchPublicGallery,
  fetchPublicPlans,
  fetchPublicServices,
  fetchPublicTrainers,
  fetchWebsiteSettings,
  subscribeToPublicCms,
} from '../lib/firestoreService';
import {
  DEFAULT_GALLERY,
  DEFAULT_PLANS,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  DEFAULT_TRAINERS,
  type GalleryImageDoc,
  type MembershipPlanDoc,
  type PromotionDoc,
  type ServiceDoc,
  type TrainerDoc,
  type WebsiteSettingsDoc,
} from '../data/defaults';
import {
  buildRouteHash,
  getRouteDef,
  parseLocationHash,
  type Lang,
  type PageRoute,
} from '../i18n/types';

interface AppContextValue {
  lang: Lang;
  isRtl: boolean;
  setLang: (lang: Lang) => void;
  route: PageRoute;
  navigate: (route: PageRoute, overrideLang?: Lang) => void;

  // Auth & RBAC
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  adminLogin: () => Promise<void>;
  emailLogin: (email: string, password: string) => Promise<void>;
  refreshAuthUser: () => Promise<void>;
  adminLogout: () => Promise<void>;

  // Public CMS data (live from Firestore with verified branch fallbacks)
  settings: WebsiteSettingsDoc;
  plans: MembershipPlanDoc[];
  services: ServiceDoc[];
  trainers: TrainerDoc[];
  gallery: GalleryImageDoc[];
  promotions: PromotionDoc[];
  cmsLoadedFromDb: boolean;
  refreshCms: (includeHidden?: boolean) => Promise<void>;
}

const LANG_STORAGE_KEY = 'vip_gym_lang_pref';

function getInitialLang(): Lang {
  try {
    const parsed = parseLocationHash(window.location.hash, 'ar');
    if (window.location.hash.includes('/en')) return 'en';
    if (window.location.hash.includes('/ar')) return 'ar';
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'en' || stored === 'ar') return stored;
    return parsed.lang;
  } catch {
    return 'ar';
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() =>
    typeof window !== 'undefined' ? getInitialLang() : 'ar'
  );
  const [route, setRoute] = useState<PageRoute>(() =>
    typeof window !== 'undefined'
      ? parseLocationHash(window.location.hash, getInitialLang()).route
      : 'home'
  );

  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  // CMS state
  const [settings, setSettings] = useState<WebsiteSettingsDoc>(DEFAULT_SETTINGS);
  const [plans, setPlans] = useState<MembershipPlanDoc[]>(DEFAULT_PLANS);
  const [services, setServices] = useState<ServiceDoc[]>(DEFAULT_SERVICES);
  const [trainers, setTrainers] = useState<TrainerDoc[]>(DEFAULT_TRAINERS);
  const [gallery, setGallery] = useState<GalleryImageDoc[]>(DEFAULT_GALLERY);
  const [promotions, setPromotions] = useState<PromotionDoc[]>([]);
  const [cmsLoadedFromDb, setCmsLoadedFromDb] = useState(false);

  const isRtl = lang === 'ar';

  // Apply HTML lang, dir, and SEO metadata dynamically
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }

    if (route === 'admin') {
      document.title =
        lang === 'ar' ? 'لوحة الإدارة – VIP GYM UMM SALAL ALI' : 'Admin Dashboard – VIP GYM UMM SALAL ALI';
      return;
    }

    const def = getRouteDef(route);
    const title =
      route === 'home'
        ? lang === 'ar'
          ? settings.seoTitleAr || def.seoTitleAr
          : settings.seoTitleEn || def.seoTitleEn
        : lang === 'ar'
          ? def.seoTitleAr
          : def.seoTitleEn;
    const desc =
      route === 'home'
        ? lang === 'ar'
          ? settings.seoDescAr || def.seoDescAr
          : settings.seoDescEn || def.seoDescEn
        : lang === 'ar'
          ? def.seoDescAr
          : def.seoDescEn;

    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', desc);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', desc);
  }, [lang, route, settings]);

  // Listen to browser hash changes
  useEffect(() => {
    const handleHash = () => {
      const parsed = parseLocationHash(window.location.hash, lang);
      if (parsed.route !== 'admin') {
        setLangState(parsed.lang);
      }
      setRoute(parsed.route);
    };
    window.addEventListener('hashchange', handleHash);
    // Ensure default route hash is reflected cleanly for /ar
    if (!window.location.hash) {
      window.history.replaceState(null, '', buildRouteHash(lang, route));
    }
    return () => window.removeEventListener('hashchange', handleHash);
  }, [lang, route]);

  // Startup connection check & public CMS fetch
  const refreshCms = useCallback(async (includeHidden = false) => {
    const [dbSettings, dbPlans, dbServices, dbTrainers, dbGallery, dbPromos] =
      await Promise.all([
        fetchWebsiteSettings(),
        fetchPublicPlans(includeHidden),
        fetchPublicServices(includeHidden),
        fetchPublicTrainers(includeHidden),
        fetchPublicGallery(),
        fetchPromotions(includeHidden),
      ]);

    const dbInitialized = Boolean(dbSettings);
    if (dbSettings) {
      setSettings(dbSettings);
    }
    if (dbInitialized || dbPlans.length > 0) {
      setPlans(dbPlans);
    }
    if (dbInitialized || dbServices.length > 0) {
      setServices(dbServices);
    }
    if (dbInitialized || dbTrainers.length > 0) {
      setTrainers(dbTrainers);
    }
    if (dbInitialized || dbGallery.length > 0) {
      setGallery(dbGallery);
    }
    setPromotions(dbPromos);
    setCmsLoadedFromDb(
      dbInitialized ||
        dbPlans.length > 0 ||
        dbServices.length > 0 ||
        dbTrainers.length > 0 ||
        dbGallery.length > 0
    );
  }, []);

  const routeRef = useRef<PageRoute>(route);
  useEffect(() => {
    routeRef.current = route;
  }, [route]);

  useEffect(() => {
    testConnection();
    let dbSettingsPresent = false;
    const unsubscribe = subscribeToPublicCms({
      onSettings: (dbSettings) => {
        if (dbSettings) {
          dbSettingsPresent = true;
          setSettings(dbSettings);
          setCmsLoadedFromDb(true);
        } else {
          dbSettingsPresent = false;
          setSettings(DEFAULT_SETTINGS);
        }
      },
      onPlans: (dbPlans) => {
        if (routeRef.current === 'admin') return;
        const hasLegacy = dbPlans.some((p) =>
          /Mansoura|المنصورة|FITNESS ONE/i.test(`${p.descriptionAr} ${p.descriptionEn}`)
        );
        if (hasLegacy) return;
        if (dbSettingsPresent || dbPlans.length > 0) {
          setPlans(dbPlans);
          if (dbPlans.length > 0) setCmsLoadedFromDb(true);
        }
      },
      onServices: (dbServices) => {
        if (routeRef.current === 'admin') return;
        const hasLegacy = dbServices.some((s) => (s.imageUrl || '').includes('2026-12-27_'));
        if (hasLegacy) return;
        if (dbSettingsPresent || dbServices.length > 0) {
          setServices(dbServices);
          if (dbServices.length > 0) setCmsLoadedFromDb(true);
        }
      },
      onTrainers: (dbTrainers) => {
        if (routeRef.current === 'admin') return;
        const hasLegacy = dbTrainers.some(
          (t) => t.id === 'coach-fayis' || (t.imageUrl || '').includes('2026-12-27_')
        );
        if (hasLegacy) return;
        if (dbSettingsPresent || dbTrainers.length > 0) {
          setTrainers(dbTrainers);
          if (dbTrainers.length > 0) setCmsLoadedFromDb(true);
        }
      },
      onGallery: (dbGallery) => {
        if (routeRef.current === 'admin') return;
        const hasLegacy = dbGallery.some((g) => (g.imageUrl || '').includes('2026-12-27_'));
        if (hasLegacy) return;
        if (dbSettingsPresent || dbGallery.length > 0) {
          setGallery(dbGallery);
          if (dbGallery.length > 0) setCmsLoadedFromDb(true);
        }
      },
      onPromotions: (dbPromos) => {
        if (routeRef.current === 'admin') return;
        setPromotions(dbPromos);
      },
    });
    return () => unsubscribe();
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setIsSuperAdmin(false);
        setAuthReady(true);
        return;
      }
      const isPasswordProvider = nextUser.providerData.some(
        (p) => p.providerId === 'password'
      );
      const superFlag =
        nextUser.uid === BOOTSTRAPPED_ADMIN_UID ||
        ((nextUser.email || '').toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() &&
          (nextUser.emailVerified || isPasswordProvider));

      if (superFlag) {
        setIsSuperAdmin(true);
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      if (!nextUser.emailVerified) {
        setIsAdmin(false);
        setIsSuperAdmin(false);
        setAuthReady(true);
        return;
      }

      setIsSuperAdmin(false);
      const dbAdmin = await checkIsAdminInDb(nextUser.uid);
      setIsAdmin(dbAdmin);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const navigate = useCallback(
    (nextRoute: PageRoute, overrideLang?: Lang) => {
      const targetLang = overrideLang ?? lang;
      if (overrideLang && overrideLang !== lang) {
        setLangState(overrideLang);
      }
      setRoute(nextRoute);
      const nextHash = buildRouteHash(targetLang, nextRoute);
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [lang]
  );

  const setLang = useCallback(
    (nextLang: Lang) => {
      setLangState(nextLang);
      if (route !== 'admin') {
        const nextHash = buildRouteHash(nextLang, route);
        if (window.location.hash !== nextHash) {
          window.location.hash = nextHash;
        }
      }
    },
    [route]
  );

  const adminLogin = async () => {
    await signInWithGoogle();
  };

  const emailLogin = async (email: string, password: string) => {
    await signInWithEmail(email, password);
  };

  const refreshAuthUser = async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    const nextUser = auth.currentUser;
    setUser(nextUser);
    const isPasswordProvider = nextUser.providerData.some(
      (p) => p.providerId === 'password'
    );
    const superFlag =
      nextUser.uid === BOOTSTRAPPED_ADMIN_UID ||
      ((nextUser.email || '').toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() &&
        (nextUser.emailVerified || isPasswordProvider));
    setIsSuperAdmin(superFlag);
    if (superFlag) {
      setIsAdmin(true);
      return;
    }
    if (!nextUser.emailVerified) {
      setIsAdmin(false);
      return;
    }
    const dbAdmin = await checkIsAdminInDb(nextUser.uid);
    setIsAdmin(dbAdmin);
  };

  const adminLogout = async () => {
    await logOut();
    if (route === 'admin') {
      navigate('home', lang);
    }
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        isRtl,
        setLang,
        route,
        navigate,
        authReady,
        user,
        isAdmin,
        isSuperAdmin,
        adminLogin,
        emailLogin,
        refreshAuthUser,
        adminLogout,
        settings,
        plans,
        services,
        trainers,
        gallery,
        promotions,
        cmsLoadedFromDb,
        refreshCms,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
