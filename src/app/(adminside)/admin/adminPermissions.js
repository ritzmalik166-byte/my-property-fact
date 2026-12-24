/** Must match backend {@code AdminPermissionKeys}. */

export function normalizeAdminRoleName(role) {
  return String(role || "")
    .replace(/^ROLE_/i, "")
    .trim()
    .toUpperCase();
}

/** Dashboard staff Admin role (not Super Admin). */
export function isStaffAdminRoleName(roleName) {
  const n = normalizeAdminRoleName(roleName);
  if (!n || n.includes("SUPER")) return false;
  return n === "ADMIN" || n === "ADMINUSER";
}

export function roleListIncludesStaffAdmin(roles) {
  return (roles || []).some((role) => isStaffAdminRoleName(role));
}

export function roleObjectsIncludeStaffAdmin(roleObjects) {
  return (roleObjects || []).some((role) =>
    isStaffAdminRoleName(role?.roleName),
  );
}

export const ADMIN_PERMISSIONS = {
  MANAGE_WEBSITE: "MANAGE_WEBSITE",
  MANAGE_LISTING_FAQS: "MANAGE_LISTING_FAQS",
  MANAGE_OPTIONS: "MANAGE_OPTIONS",
  MANAGE_PROJECTS: "MANAGE_PROJECTS",
  MANAGE_INSIGHTS: "MANAGE_INSIGHTS",
  MANAGE_BLOGS: "MANAGE_BLOGS",
  MANAGE_AMENITIES: "MANAGE_AMENITIES",
  MANAGE_FEATURES: "MANAGE_FEATURES",
  MANAGE_NEARBY_BENEFITS: "MANAGE_NEARBY_BENEFITS",
  MANAGE_PROPERTY_APPROVALS: "MANAGE_PROPERTY_APPROVALS",
  MANAGE_ENQUIRIES: "MANAGE_ENQUIRIES",
  /** Pro: bulk-add FAQs across multiple listing pages. */
  BULK_LISTING_FAQS: "BULK_LISTING_FAQS",
  /** Super Admin tools from the left sidebar that Super Admin may hand to an Admin. */
  VIEW_LIVE_LISTINGS: "VIEW_LIVE_LISTINGS",
  VIEW_PROJECT_LISTINGS: "VIEW_PROJECT_LISTINGS",
  VIEW_LISTING_AVERAGES: "VIEW_LISTING_AVERAGES",
  MANAGE_USERS: "MANAGE_USERS",
  MANAGE_PORTAL_USERS: "MANAGE_PORTAL_USERS",
  VIEW_PORTAL_LISTING_STATS: "VIEW_PORTAL_LISTING_STATS",
  MANAGE_PENDING_PERMISSIONS: "MANAGE_PENDING_PERMISSIONS",
  VIEW_TRAFFIC_LOGS: "VIEW_TRAFFIC_LOGS",
  VIEW_SEARCH_REPORTS: "VIEW_SEARCH_REPORTS",
  VIEW_ACTIVITY_LOG: "VIEW_ACTIVITY_LOG",
  MANAGE_DATA_BACKUP: "MANAGE_DATA_BACKUP",
};

/** Super Admin tools: never part of default CMS access, each one is granted on its own. */
export const ADVANCED_ADMIN_PERMISSIONS = new Set([
  ADMIN_PERMISSIONS.VIEW_LIVE_LISTINGS,
  ADMIN_PERMISSIONS.VIEW_PROJECT_LISTINGS,
  ADMIN_PERMISSIONS.VIEW_LISTING_AVERAGES,
  ADMIN_PERMISSIONS.MANAGE_USERS,
  ADMIN_PERMISSIONS.MANAGE_PORTAL_USERS,
  ADMIN_PERMISSIONS.VIEW_PORTAL_LISTING_STATS,
  ADMIN_PERMISSIONS.MANAGE_PENDING_PERMISSIONS,
  ADMIN_PERMISSIONS.VIEW_TRAFFIC_LOGS,
  ADMIN_PERMISSIONS.VIEW_SEARCH_REPORTS,
  ADMIN_PERMISSIONS.VIEW_ACTIVITY_LOG,
  ADMIN_PERMISSIONS.MANAGE_DATA_BACKUP,
]);

/** Permissions that Super Admin must grant explicitly (not in default CMS pack). */
export const EXPLICIT_GRANT_PERMISSIONS = new Set([
  ADMIN_PERMISSIONS.MANAGE_ENQUIRIES,
  ADMIN_PERMISSIONS.BULK_LISTING_FAQS,
  ...ADVANCED_ADMIN_PERMISSIONS,
]);

/** Default CMS permissions (all except enquiries / pro features). Used when assigning Admin role. */
export const DEFAULT_STAFF_ADMIN_PERMISSIONS = Object.values(
  ADMIN_PERMISSIONS,
).filter((key) => !EXPLICIT_GRANT_PERMISSIONS.has(key));

function isProPermissionDef(def) {
  if (!def) return false;
  if (def.pro === true || def.pro === "true") return true;
  return String(def.key || "").toUpperCase() === ADMIN_PERMISSIONS.BULK_LISTING_FAQS;
}

function isAdvancedPermissionDef(def) {
  if (!def) return false;
  if (def.group === "advanced") return true;
  return ADVANCED_ADMIN_PERMISSIONS.has(String(def.key || "").toUpperCase());
}

/** cms = default CMS modules, pro = pro features, advanced = Super Admin tools from the sidebar. */
export function splitPermissionDefinitions(definitions = []) {
  const cms = [];
  const pro = [];
  const advanced = [];
  for (const def of definitions) {
    if (isProPermissionDef(def)) pro.push(def);
    else if (isAdvancedPermissionDef(def)) advanced.push(def);
    else cms.push(def);
  }
  return { cms, pro, advanced };
}

/** Labels for Manage Users permission checkboxes (fallback if API unavailable). */
export const ADMIN_PERMISSION_DEFINITIONS = [
  {
    key: ADMIN_PERMISSIONS.MANAGE_WEBSITE,
    label: "Manage website",
    description: "Home banners and similar site content",
    pro: false,
  },
  {
    key: ADMIN_PERMISSIONS.MANAGE_LISTING_FAQS,
    label: "Manage listing page FAQs",
    description:
      "FAQs and SEO content for listing pages (commercial property, new projects, flats, apartments, BHK, shops, etc.)",
    pro: false,
  },
  {
    key: ADMIN_PERMISSIONS.MANAGE_OPTIONS,
    label: "Manage options",
    description:
      "Countries, states, cities, builders, project types, careers, etc.",
    pro: false,
  },
  {
    key: ADMIN_PERMISSIONS.MANAGE_PROJECTS,
    label: "Manage projects",
    description:
      "Projects, banners, galleries, FAQs, amenities, floor plans, Excel bulk upload",
    pro: false,
  },
  {
    key: ADMIN_PERMISSIONS.MANAGE_INSIGHTS,
    label: "Insight management",
    description:
      "City price data, locality scores, headers, insight categories, top developers",
    pro: false,
  },
  {
    key: ADMIN_PERMISSIONS.MANAGE_BLOGS,
    label: "Blog management",
    description: "Blogs and blog categories",
    pro: false,
  },
  {
    key: ADMIN_PERMISSIONS.MANAGE_AMENITIES,
    label: "Amenities",
    description: "Master amenities list",
    pro: false,
  },
  {
    key: ADMIN_PERMISSIONS.MANAGE_FEATURES,
    label: "Features",
    description: "Property features",
    pro: false,
  },
  {
    key: ADMIN_PERMISSIONS.MANAGE_NEARBY_BENEFITS,
    label: "Nearby benefits",
    description: "Location / nearby benefit content",
    pro: false,
  },
  {
    key: ADMIN_PERMISSIONS.MANAGE_PROPERTY_APPROVALS,
    label: "Property approvals",
    description: "Review and approve user-submitted property listings",
    pro: false,
  },
  {
    key: ADMIN_PERMISSIONS.MANAGE_ENQUIRIES,
    label: "Manage enquiries",
    description:
      "View leads and enquiries after entering the 4-digit code set by Super Admin",
    pro: false,
  },
  {
    key: ADMIN_PERMISSIONS.BULK_LISTING_FAQS,
    label: "Bulk FAQ add",
    description:
      "Add multiple FAQs for various listing pages in one go",
    pro: true,
  },
  {
    key: ADMIN_PERMISSIONS.VIEW_LIVE_LISTINGS,
    label: "Live listings",
    description: "See every listing that is live on the website",
    pro: false,
    group: "advanced",
  },
  {
    key: ADMIN_PERMISSIONS.VIEW_PROJECT_LISTINGS,
    label: "Project listings",
    description:
      "Timeline of projects and listings created, with who listed them (view only)",
    pro: false,
    group: "advanced",
  },
  {
    key: ADMIN_PERMISSIONS.VIEW_LISTING_AVERAGES,
    label: "Listing averages",
    description: "Average listings per person per day, week and month",
    pro: false,
    group: "advanced",
  },
  {
    key: ADMIN_PERMISSIONS.MANAGE_USERS,
    label: "Manage users",
    description:
      "Create, edit, activate, deactivate and delete regular users. Admin and Super Admin accounts, roles and permissions stay with Super Admin",
    pro: false,
    group: "advanced",
  },
  {
    key: ADMIN_PERMISSIONS.MANAGE_PORTAL_USERS,
    label: "Manage portal users",
    description:
      "Edit, activate and deactivate broker and owner accounts from the portal",
    pro: false,
    group: "advanced",
  },
  {
    key: ADMIN_PERMISSIONS.VIEW_PORTAL_LISTING_STATS,
    label: "Portal listing counts",
    description: "How many properties each broker and owner has listed",
    pro: false,
    group: "advanced",
  },
  {
    key: ADMIN_PERMISSIONS.MANAGE_PENDING_PERMISSIONS,
    label: "Pending permissions",
    description:
      "Approve or reject waiting staff accounts and password reset requests (not for Super Admin accounts)",
    pro: false,
    group: "advanced",
  },
  {
    key: ADMIN_PERMISSIONS.VIEW_TRAFFIC_LOGS,
    label: "Traffic & logs",
    description: "Website traffic, IP tracking and admin audit logs",
    pro: false,
    group: "advanced",
  },
  {
    key: ADMIN_PERMISSIONS.VIEW_SEARCH_REPORTS,
    label: "Search reports",
    description: "Weekly and monthly search keyword reports with Excel export",
    pro: false,
    group: "advanced",
  },
  {
    key: ADMIN_PERMISSIONS.VIEW_ACTIVITY_LOG,
    label: "Activity log",
    description: "History of actions taken in the admin panel",
    pro: false,
    group: "advanced",
  },
  {
    key: ADMIN_PERMISSIONS.MANAGE_DATA_BACKUP,
    label: "Data backup",
    description: "Run, cancel and download database and media backups",
    pro: false,
    group: "advanced",
  },
];

export function canAccessAdminPath(roles, permissions, pathname) {
  const normalizedRoles = (roles || []).map((r) => normalizeAdminRoleName(r));
  const isSuper = normalizedRoles.includes("SUPERADMIN");
  const isAdmin = roleListIncludesStaffAdmin(normalizedRoles);
  if (isSuper) return { ok: true };
  if (!isAdmin) return { ok: false, redirect: "/admin/dashboard" };

  const perms = new Set(
    (permissions || []).map((p) => String(p || "").toUpperCase()),
  );
  const has = (key) => perms.has(String(key).toUpperCase());

  // Never delegated: old approvals page stays Super Admin only.
  if (pathname.startsWith("/admin/dashboard/pending-admin-approvals")) {
    return { ok: false, redirect: "/admin/dashboard" };
  }

  if (
    pathname === "/admin/dashboard/enquiries" ||
    pathname.startsWith("/admin/dashboard/enquiries/")
  ) {
    return has(ADMIN_PERMISSIONS.MANAGE_ENQUIRIES)
      ? { ok: true }
      : { ok: false, redirect: "/admin/dashboard" };
  }

  const rules = [
    // Super Admin tools, each granted on its own in Manage Users.
    ["/admin/dashboard/live-listings", ADMIN_PERMISSIONS.VIEW_LIVE_LISTINGS],
    [
      "/admin/dashboard/project-activity",
      ADMIN_PERMISSIONS.VIEW_PROJECT_LISTINGS,
    ],
    [
      "/admin/dashboard/listing-averages",
      ADMIN_PERMISSIONS.VIEW_LISTING_AVERAGES,
    ],
    ["/admin/dashboard/manage-users", ADMIN_PERMISSIONS.MANAGE_USERS],
    [
      "/admin/dashboard/manage-portal-users",
      ADMIN_PERMISSIONS.MANAGE_PORTAL_USERS,
    ],
    [
      "/admin/dashboard/portal-listing-stats",
      ADMIN_PERMISSIONS.VIEW_PORTAL_LISTING_STATS,
    ],
    [
      "/admin/dashboard/pending-permissions",
      ADMIN_PERMISSIONS.MANAGE_PENDING_PERMISSIONS,
    ],
    ["/admin/dashboard/super-tracking", ADMIN_PERMISSIONS.VIEW_TRAFFIC_LOGS],
    ["/admin/dashboard/search-reports", ADMIN_PERMISSIONS.VIEW_SEARCH_REPORTS],
    ["/admin/dashboard/activity-log", ADMIN_PERMISSIONS.VIEW_ACTIVITY_LOG],
    ["/admin/dashboard/data-backup", ADMIN_PERMISSIONS.MANAGE_DATA_BACKUP],
    ["/admin/dashboard/manage-home-banners", ADMIN_PERMISSIONS.MANAGE_WEBSITE],
    ["/admin/dashboard/manage-testimonials", ADMIN_PERMISSIONS.MANAGE_WEBSITE],
    [
      "/admin/dashboard/manage-listing-faqs",
      ADMIN_PERMISSIONS.MANAGE_LISTING_FAQS,
    ],
    [
      "/admin/dashboard/manage-listing-content",
      ADMIN_PERMISSIONS.MANAGE_LISTING_FAQS,
    ],
    [
      "/admin/dashboard/manage-countries",
      ADMIN_PERMISSIONS.MANAGE_OPTIONS,
    ],
    ["/admin/dashboard/manage-states", ADMIN_PERMISSIONS.MANAGE_OPTIONS],
    ["/admin/dashboard/manage-cities", ADMIN_PERMISSIONS.MANAGE_OPTIONS],
    ["/admin/dashboard/manage-localities", ADMIN_PERMISSIONS.MANAGE_OPTIONS],
    [
      "/admin/dashboard/manage-score-evalution",
      ADMIN_PERMISSIONS.MANAGE_INSIGHTS,
    ],
    ["/admin/dashboard/project-types", ADMIN_PERMISSIONS.MANAGE_OPTIONS],
    [
      "/admin/dashboard/manage-project-status",
      ADMIN_PERMISSIONS.MANAGE_OPTIONS,
    ],
    ["/admin/dashboard/builder", ADMIN_PERMISSIONS.MANAGE_OPTIONS],
    ["/admin/dashboard/budget-options", ADMIN_PERMISSIONS.MANAGE_OPTIONS],
    [
      "/admin/dashboard/manage-career-applications",
      ADMIN_PERMISSIONS.MANAGE_OPTIONS,
    ],
    ["/admin/dashboard/project-amenity", ADMIN_PERMISSIONS.MANAGE_PROJECTS],
    ["/admin/dashboard/manage-banners", ADMIN_PERMISSIONS.MANAGE_PROJECTS],
    ["/admin/dashboard/manage-floor-plans", ADMIN_PERMISSIONS.MANAGE_PROJECTS],
    ["/admin/dashboard/manage-gallery", ADMIN_PERMISSIONS.MANAGE_PROJECTS],
    ["/admin/dashboard/manage-faqs", ADMIN_PERMISSIONS.MANAGE_PROJECTS],
    [
      "/admin/dashboard/manage-project-about",
      ADMIN_PERMISSIONS.MANAGE_PROJECTS,
    ],
    [
      "/admin/dashboard/manage-project-walkthrough",
      ADMIN_PERMISSIONS.MANAGE_PROJECTS,
    ],
    [
      "/admin/dashboard/location-benifits",
      ADMIN_PERMISSIONS.MANAGE_PROJECTS,
    ],
    ["/admin/dashboard/manage-projects", ADMIN_PERMISSIONS.MANAGE_PROJECTS],
    ["/admin/dashboard/manage-project-seo", ADMIN_PERMISSIONS.MANAGE_PROJECTS],
    ["/admin/dashboard/projects", ADMIN_PERMISSIONS.MANAGE_PROJECTS],
    ["/admin/dashboard/city-price-data", ADMIN_PERMISSIONS.MANAGE_INSIGHTS],
    [
      "/admin/dashboard/manage-insight-headers",
      ADMIN_PERMISSIONS.MANAGE_INSIGHTS,
    ],
    ["/admin/dashboard/insight-category", ADMIN_PERMISSIONS.MANAGE_INSIGHTS],
    ["/admin/dashboard/top-developers", ADMIN_PERMISSIONS.MANAGE_INSIGHTS],
    ["/admin/dashboard/aminities", ADMIN_PERMISSIONS.MANAGE_AMENITIES],
    ["/admin/dashboard/manage-features", ADMIN_PERMISSIONS.MANAGE_FEATURES],
    [
      "/admin/dashboard/manage-location-benefits",
      ADMIN_PERMISSIONS.MANAGE_NEARBY_BENEFITS,
    ],
    ["/admin/dashboard/manage-blogs", ADMIN_PERMISSIONS.MANAGE_BLOGS],
    ["/admin/dashboard/manage-categories", ADMIN_PERMISSIONS.MANAGE_BLOGS],
    [
      "/admin/dashboard/property-approvals",
      ADMIN_PERMISSIONS.MANAGE_PROPERTY_APPROVALS,
    ],
  ];

  const sorted = [...rules].sort((a, b) => b[0].length - a[0].length);
  for (const [prefix, key] of sorted) {
    if (pathname === prefix || pathname.startsWith(prefix + "/")) {
      return has(key)
        ? { ok: true }
        : { ok: false, redirect: "/admin/dashboard" };
    }
  }

  return { ok: true };
}
