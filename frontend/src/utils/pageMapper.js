export const PAGE_GROUPS = [
{
  key: "home",
  label: "Home",
  match: [
    /^\/$/,               
    /^$/,                     
    /^\/\?.*$/,              
    /^\/index(\.html)?$/,    
    /^\/home$/,                
  ],
}
,
  {
    key: "blogs",
    label: "Blogs",
    match: [/^\/blogs(\/.*)?$/],
  },
  {
    key: "event_venues",
    label: "Event Venues",
    match: [
      /^\/event-venues(\/.*)?$/,
    ],
  },
    {
    key: "event_venues_pages",
    label: "Event Venues pages",
    match: [
      /^\/event-venue(\/.*)?$/,
    ],
  },
    {
    key: "packages",
    label: "packages",
    match: [
      /^\/event-planning-services(\/.*)?$/,
    ],
  },
  {
    key: "vendors",
    label: "Vendors",
    match: [/^\/vendors(\/.*)?$/],
  },
  {
    key: "reviews",
    label: "Reviews",
    match: [/^\/reviews(\/.*)?$/, /^\/testimonials$/],
  },
  {
    key: "packages",
    label: "Packages",
    match: [/^\/package(\/.*)?$/],
  },
  {
    key: "pricing_plans",
    label: "Pricing Plans",
    match: [/^\/pricing-plans$/],
  },
  {
    key: "user_login",
    label: "User Login",
    match: [/^\/userlogin$/],
  },
  {
    key: "admin_dashboard",
    label: "Admin Dashboard",
    match: [/^\/admin\/dashboard$/],
    internal: true,
  },
  {
    key: "admin_login",
    label: "Admin Login",
    match: [/^\/admin\/login$/],
    internal: true,
  },
];



export const mapPagePathToName = (path) => {
  if (!path) return "other_pages";
  const cleanPath = path.toLowerCase();

  for (const group of PAGE_GROUPS) {
    if (group.match.some((regex) => regex.test(cleanPath))) {
      return group.key;
    }
  }
  return "other_pages";
};


export const isPublicPage = (path) => {
  const cleanPath = path?.toLowerCase();

  const group = PAGE_GROUPS.find(g =>
    g.match.some(r => r.test(cleanPath))
  );

  return !group?.internal;
};
